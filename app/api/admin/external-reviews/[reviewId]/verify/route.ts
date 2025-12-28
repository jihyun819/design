import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { ReviewValidationRule } from '@/types/admin'

// FastAPI 크롤링 타임아웃 (30초)
// 크롤링은 Playwright로 실제 브라우저를 사용하므로 시간이 오래 걸릴 수 있음
const FASTAPI_TIMEOUT_MS = 30000

// FastAPI 응답 타입
interface VerifyResponse {
  success: boolean
  platform: string
  title: string
  content_preview: string
  match_result?: {
    passed: boolean
    title_matched: string[]
    content_matched: string[]
    score: number
    details: Array<{
      rule_id: string
      target: string
      condition: string
      passed: boolean
      matched_keywords: string[]
      score_contribution: number
    }>
    message: string
  }
  crawl_method: string
  error_message?: string
}

interface RouteParams {
  params: Promise<{ reviewId: string }>
}

// POST: 외부 리뷰 URL 검증 (크롤링 + 키워드 매칭)
export const POST = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const supabase = await createServiceRoleClient()
  const { reviewId } = await routeParams.params

  // 2. 외부 리뷰 조회
  const { data: review, error: reviewError } = await supabase
    .from('external_reviews')
    .select('id, user_id, blog_url, status')
    .eq('id', reviewId)
    .single()

  if (reviewError || !review) {
    console.error('External review query error:', reviewError)
    return NextResponse.json({ error: 'External review not found' }, { status: 404 })
  }

  // 3. admin_settings에서 키워드 룰 조회
  const { data: settingsData, error: settingsError } = await supabase
    .from('admin_settings')
    .select('setting_value')
    .eq('setting_key', 'review_keyword_rules')
    .single()

  if (settingsError) {
    console.error('Settings query error:', settingsError)
    return NextResponse.json(
      { error: 'Failed to fetch keyword rules. Please configure rules first.' },
      { status: 500 }
    )
  }

  const rulesConfig = settingsData?.setting_value as { rules?: ReviewValidationRule[] } | null
  const rules: ReviewValidationRule[] = rulesConfig?.rules || []

  if (rules.length === 0) {
    return NextResponse.json(
      { error: 'No keyword rules configured. Please add rules in admin settings.' },
      { status: 400 }
    )
  }

  // 4. FastAPI 크롤링 API 호출
  const fastApiUrl = process.env.FASTAPI_URL
  if (!fastApiUrl) {
    console.error('FASTAPI_URL not configured')
    return NextResponse.json(
      { error: 'Backend service not configured' },
      { status: 500 }
    )
  }

  let verifyResult: VerifyResponse
  try {
    // AbortController로 timeout 구현
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), FASTAPI_TIMEOUT_MS)

    const response = await fetch(`${fastApiUrl}/api/crawl/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: review.blog_url,
        rules: rules,
      }),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('FastAPI error:', response.status, errorText)
      throw new Error(`Backend returned ${response.status}`)
    }

    verifyResult = await response.json()
  } catch (fetchError) {
    console.error('FastAPI fetch error:', fetchError)

    // Timeout 발생 여부 확인
    const isTimeout = fetchError instanceof Error && fetchError.name === 'AbortError'
    const errorMessage = isTimeout
      ? `크롤링 시간 초과 (${FASTAPI_TIMEOUT_MS / 1000}초). 수동 검토가 필요합니다.`
      : '백엔드 서비스 연결 실패. 수동 검토가 필요합니다.'

    if (isTimeout) {
      console.warn(`FastAPI request timeout (${FASTAPI_TIMEOUT_MS}ms)`)
    }

    // FastAPI 연결 실패 또는 timeout 시 수동 검토로 전환
    const { error: updateError } = await supabase
      .from('external_reviews')
      .update({
        status: 'manual_review',
        verified_at: new Date().toISOString(),
        admin_comment: errorMessage,
      })
      .eq('id', reviewId)

    if (updateError) {
      console.error('Update error:', updateError)
    }

    return NextResponse.json({
      success: false,
      message: errorMessage,
      status: 'manual_review',
    })
  }

  // 5. 결과를 external_reviews 테이블에 저장
  const updateData: Record<string, unknown> = {
    verified_at: new Date().toISOString(),
  }

  if (verifyResult.success) {
    updateData.title_extracted = verifyResult.title
    updateData.content_extracted = verifyResult.content_preview
    updateData.keyword_matched = verifyResult.match_result?.passed
      ? [...(verifyResult.match_result.title_matched || []), ...(verifyResult.match_result.content_matched || [])]
      : []

    // 매칭 결과에 따라 상태 결정
    if (verifyResult.match_result?.passed) {
      updateData.status = 'verified'
    } else {
      updateData.status = 'manual_review'
    }
  } else {
    // 크롤링 실패 시 수동 검토로 전환
    updateData.status = 'manual_review'
    updateData.admin_comment = verifyResult.error_message || 'Crawling failed'
  }

  const { error: updateError } = await supabase
    .from('external_reviews')
    .update(updateData)
    .eq('id', reviewId)

  if (updateError) {
    console.error('External review update error:', updateError)
    return NextResponse.json({ error: 'Failed to update review' }, { status: 500 })
  }

  // 6. 응답 반환
  return NextResponse.json({
    success: verifyResult.success,
    platform: verifyResult.platform,
    title: verifyResult.title || '',
    content_preview: verifyResult.content_preview || '',
    match_result: verifyResult.match_result || null,
    crawl_method: verifyResult.crawl_method,
    status: updateData.status,
    error_message: verifyResult.error_message || null,
  })
})
