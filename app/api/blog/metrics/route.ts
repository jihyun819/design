import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { BlogMetricsEvent } from '@/types/blog'

interface MetricsRequestBody {
  events: BlogMetricsEvent[]
}

/**
 * POST /api/blog/metrics
 * 블로그 성과 지표 이벤트 수집
 *
 * Request Body:
 * {
 *   events: BlogMetricsEvent[]
 * }
 */
export async function POST(request: NextRequest) {
  try {
    // sendBeacon은 Content-Type이 text/plain일 수 있음
    const contentType = request.headers.get('content-type') || ''
    let body: MetricsRequestBody

    if (contentType.includes('application/json')) {
      body = await request.json()
    } else {
      // sendBeacon의 Blob 처리
      const text = await request.text()
      body = JSON.parse(text)
    }

    const { events } = body

    if (!events || !Array.isArray(events) || events.length === 0) {
      return NextResponse.json(
        { error: 'No events provided' },
        { status: 400 }
      )
    }

    const supabase = await createServerSupabaseClient()

    // 이벤트별로 처리
    const results = await Promise.allSettled(
      events.map(event => processEvent(supabase, event))
    )

    // 실패한 이벤트 로깅
    const failed = results.filter(r => r.status === 'rejected')
    if (failed.length > 0) {
      console.error('[BlogMetrics] Some events failed:', failed)
    }

    return NextResponse.json({
      success: true,
      processed: results.filter(r => r.status === 'fulfilled').length,
      failed: failed.length,
    })
  } catch (error) {
    console.error('[BlogMetrics] Error processing events:', error)
    return NextResponse.json(
      { error: 'Failed to process events' },
      { status: 500 }
    )
  }
}

/**
 * 개별 이벤트 처리
 */
async function processEvent(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  event: BlogMetricsEvent
): Promise<void> {
  const { post_id, event_type, payload } = event

  // post_id 검증
  if (!post_id || typeof post_id !== 'string') {
    throw new Error('Invalid post_id')
  }

  switch (event_type) {
    case 'view':
      await incrementMetric(supabase, post_id, { view_count: 1 })
      break

    case 'scroll':
      if (payload.scroll_depth !== undefined) {
        await updateScrollDepth(supabase, post_id, payload.scroll_depth)
      }
      break

    case 'cta_click':
      await incrementMetric(supabase, post_id, { cta_click_count: 1 })
      break

    case 'exit':
      await handleExitEvent(supabase, post_id, payload)
      break

    default:
      console.warn(`[BlogMetrics] Unknown event type: ${event_type}`)
  }
}

/**
 * 단순 증분 업데이트
 */
async function incrementMetric(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  postId: string,
  increments: Record<string, number>
): Promise<void> {
  // 먼저 metrics 레코드 존재 확인 (없으면 생성)
  await ensureMetricsRecord(supabase, postId)

  // RPC 함수 사용하여 원자적 증분 (race condition 방지)
  const updates: string[] = []
  const values: unknown[] = [postId]
  let paramIndex = 2

  for (const [key, value] of Object.entries(increments)) {
    updates.push(`${key} = ${key} + $${paramIndex}`)
    values.push(value)
    paramIndex++
  }

  const { error } = await supabase.rpc('increment_blog_metrics', {
    p_post_id: postId,
    p_view_count: increments.view_count || 0,
    p_cta_click_count: increments.cta_click_count || 0,
    p_bounce_count: increments.bounce_count || 0,
    p_read_complete_count: increments.read_complete_count || 0,
  })

  if (error) {
    // RPC 함수가 없으면 일반 업데이트 시도
    if (error.code === '42883') { // function does not exist
      const currentData = await supabase
        .from('blog_metrics')
        .select('*')
        .eq('post_id', postId)
        .single()

      if (currentData.data) {
        const updateData: Record<string, number> = {}
        for (const [key, value] of Object.entries(increments)) {
          updateData[key] = (currentData.data[key] || 0) + value
        }

        const { error: updateError } = await supabase
          .from('blog_metrics')
          .update(updateData)
          .eq('post_id', postId)

        if (updateError) throw updateError
      }
    } else {
      throw error
    }
  }
}

/**
 * 스크롤 깊이 업데이트
 */
async function updateScrollDepth(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  postId: string,
  scrollDepth: number
): Promise<void> {
  await ensureMetricsRecord(supabase, postId)

  // 스크롤 깊이 합계와 샘플 수 증가
  const { data: current } = await supabase
    .from('blog_metrics')
    .select('scroll_depth_sum, scroll_depth_samples')
    .eq('post_id', postId)
    .single()

  if (current) {
    const { error } = await supabase
      .from('blog_metrics')
      .update({
        scroll_depth_sum: (current.scroll_depth_sum || 0) + scrollDepth,
        scroll_depth_samples: (current.scroll_depth_samples || 0) + 1,
      })
      .eq('post_id', postId)

    if (error) throw error
  }
}

/**
 * 이탈 이벤트 처리
 */
async function handleExitEvent(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  postId: string,
  payload: BlogMetricsEvent['payload']
): Promise<void> {
  await ensureMetricsRecord(supabase, postId)

  const { data: current } = await supabase
    .from('blog_metrics')
    .select('*')
    .eq('post_id', postId)
    .single()

  if (current) {
    const updates: Record<string, number> = {
      time_on_page_total: (current.time_on_page_total || 0) + (payload.time_on_page || 0),
    }

    // 이탈 여부
    if (payload.is_bounce) {
      updates.bounce_count = (current.bounce_count || 0) + 1
    }

    // 읽기 완료 여부 (scroll_depth >= 80%)
    if (payload.scroll_depth && payload.scroll_depth >= 80) {
      updates.read_complete_count = (current.read_complete_count || 0) + 1
    }

    const { error } = await supabase
      .from('blog_metrics')
      .update(updates)
      .eq('post_id', postId)

    if (error) throw error
  }
}

/**
 * metrics 레코드 존재 확인 및 생성
 */
async function ensureMetricsRecord(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  postId: string
): Promise<void> {
  const { data: existing } = await supabase
    .from('blog_metrics')
    .select('id')
    .eq('post_id', postId)
    .single()

  if (!existing) {
    // 레코드가 없으면 생성 (트리거가 실패했거나 기존 포스트)
    const { error } = await supabase
      .from('blog_metrics')
      .insert({ post_id: postId })

    // 중복 에러는 무시 (race condition)
    if (error && error.code !== '23505') {
      throw error
    }
  }
}

/**
 * GET /api/blog/metrics
 * 블로그 성과 지표 조회 (관리자용)
 *
 * Query Parameters:
 * - post_id: 특정 포스트 조회
 * - limit: 상위 N개 조회 (default: 10)
 * - sort_by: 정렬 기준 (default: view_count)
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { searchParams } = new URL(request.url)

    const postId = searchParams.get('post_id')
    const limit = parseInt(searchParams.get('limit') || '10')
    const sortBy = searchParams.get('sort_by') || 'view_count'

    if (postId) {
      // 특정 포스트 조회
      const { data, error } = await supabase
        .from('blog_metrics')
        .select('*')
        .eq('post_id', postId)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          return NextResponse.json({ error: 'Metrics not found' }, { status: 404 })
        }
        throw error
      }

      // 파생 지표 계산
      const computed = computeMetrics(data)

      return NextResponse.json({ data: computed })
    }

    // 상위 N개 조회
    const { data, error } = await supabase
      .from('blog_metrics')
      .select(`
        *,
        post:blog_posts(id, title, slug, published_at, content_type, target_entity)
      `)
      .order(sortBy, { ascending: false })
      .limit(limit)

    if (error) throw error

    // 파생 지표 계산
    const computedData = data?.map(item => ({
      ...computeMetrics(item),
      post: item.post,
    }))

    return NextResponse.json({ data: computedData })
  } catch (error) {
    console.error('[BlogMetrics] Error fetching metrics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch metrics' },
      { status: 500 }
    )
  }
}

/**
 * 파생 지표 계산
 */
function computeMetrics(metrics: Record<string, unknown>) {
  const viewCount = (metrics.view_count as number) || 0
  const scrollSamples = (metrics.scroll_depth_samples as number) || 0

  return {
    ...metrics,
    // 평균 체류 시간 (초)
    time_on_page_avg: viewCount > 0
      ? Math.round(((metrics.time_on_page_total as number) || 0) / viewCount)
      : 0,
    // 평균 스크롤 깊이 (%)
    scroll_depth_avg: scrollSamples > 0
      ? Math.round(((metrics.scroll_depth_sum as number) || 0) / scrollSamples)
      : 0,
    // 이탈률
    bounce_rate: viewCount > 0
      ? Number((((metrics.bounce_count as number) || 0) / viewCount).toFixed(4))
      : 0,
    // 읽기 완료율
    read_completion_rate: viewCount > 0
      ? Number((((metrics.read_complete_count as number) || 0) / viewCount).toFixed(4))
      : 0,
    // CTA 전환율
    cta_conversion_rate: viewCount > 0
      ? Number((((metrics.cta_click_count as number) || 0) / viewCount).toFixed(4))
      : 0,
  }
}
