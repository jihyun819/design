/**
 * Review Keyword Rules API Routes
 *
 * GET: 리뷰 검증용 키워드 룰 목록 조회
 * POST: 새 키워드 룰 생성
 *
 * SOLID 원칙:
 * - S: 리뷰 키워드 룰 CRUD 담당
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

/**
 * 키워드 룰 타입 정의
 */
export interface ReviewKeywordRule {
  id: string
  rule_id: string
  rule_name: string
  target: 'title' | 'content' | 'both'
  keywords: string[]
  condition: 'any_required' | 'all_required' | 'any_optional' | 'none'
  description: string | null
  score_weight: number  // DEPRECATED: 점수 기반 검증에서 체크리스트 기반으로 전환
  min_count: number  // NEW: 키워드 최소 출현 횟수
  is_active: boolean
  display_order: number
  created_at: string
  updated_at: string
}

/**
 * GET /api/admin/review-keyword-rules
 * 활성화된 키워드 룰 목록 조회 (display_order 정렬)
 */
export const GET = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServiceRoleClient()

  // 쿼리 파라미터로 활성화 필터 옵션
  const { searchParams } = new URL(request.url)
  const activeOnly = searchParams.get('active_only') === 'true'

  let query = supabase
    .from('review_keyword_rules')
    .select('*')
    .order('display_order', { ascending: true })

  if (activeOnly) {
    query = query.eq('is_active', true)
  }

  const { data: rules, error } = await query

  if (error) {
    console.error('Review keyword rules query error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch keyword rules' },
      { status: 500 }
    )
  }

  return NextResponse.json({
    rules: rules || [],
    count: rules?.length || 0,
  })
})

/**
 * POST /api/admin/review-keyword-rules
 * 새 키워드 룰 생성
 *
 * Required fields:
 * - rule_id: 룰 식별자 (필수, 고유값)
 * - rule_name: 룰 이름 (필수)
 * - target: 검사 대상 (필수)
 * - keywords: 키워드 배열 (필수)
 * - condition: 매칭 조건 (필수)
 *
 * Optional fields:
 * - description: 설명
 * - min_count: 최소 출현 횟수 (기본값: 1, 최소: 1)
 * - score_weight: 점수 가중치 (DEPRECATED, 기본값: 10)
 * - is_active: 활성 상태 (기본값: true)
 * - display_order: 정렬 순서 (기본값: 0)
 */
export const POST = withAdminAuth(async (request: NextRequest) => {
  const body = await request.json()
  const {
    rule_id,
    rule_name,
    target,
    keywords,
    condition,
    description,
    min_count,
    score_weight,
    is_active,
    display_order,
  } = body

  // 필수 필드 검증
  if (!rule_id || typeof rule_id !== 'string' || rule_id.trim() === '') {
    return NextResponse.json({ error: 'rule_id is required' }, { status: 400 })
  }

  if (!rule_name || typeof rule_name !== 'string' || rule_name.trim() === '') {
    return NextResponse.json({ error: 'rule_name is required' }, { status: 400 })
  }

  if (!['title', 'content', 'both'].includes(target)) {
    return NextResponse.json(
      { error: 'target must be one of: title, content, both' },
      { status: 400 }
    )
  }

  if (!Array.isArray(keywords) || keywords.length === 0) {
    return NextResponse.json(
      { error: 'keywords must be a non-empty array' },
      { status: 400 }
    )
  }

  if (!['any_required', 'all_required', 'any_optional', 'none'].includes(condition)) {
    return NextResponse.json(
      { error: 'condition must be one of: any_required, all_required, any_optional, none' },
      { status: 400 }
    )
  }

  // min_count 검증 (1 이상이어야 함)
  if (min_count !== undefined && (typeof min_count !== 'number' || min_count < 1)) {
    return NextResponse.json(
      { error: 'min_count must be a number >= 1' },
      { status: 400 }
    )
  }

  const supabase = await createServiceRoleClient()

  // 새 키워드 룰 생성
  const { data: rule, error } = await supabase
    .from('review_keyword_rules')
    .insert({
      rule_id: rule_id.trim(),
      rule_name: rule_name.trim(),
      target,
      keywords: keywords.map((k: string) => k.trim()),
      condition,
      description: description?.trim() || null,
      min_count: min_count ?? 1,  // NEW: 기본값 1
      score_weight: score_weight ?? 10,  // DEPRECATED
      is_active: is_active ?? true,
      display_order: display_order ?? 0,
    })
    .select()
    .single()

  if (error) {
    console.error('Review keyword rule insert error:', error)

    if (error.code === '23505') {
      return NextResponse.json(
        { error: '이미 존재하는 rule_id입니다' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create keyword rule' },
      { status: 500 }
    )
  }

  return NextResponse.json(
    {
      success: true,
      rule,
    },
    { status: 201 }
  )
})
