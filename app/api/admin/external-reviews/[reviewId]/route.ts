/**
 * 외부 리뷰 관리 API
 *
 * GET /api/admin/external-reviews/[reviewId] - 리뷰 상세 조회
 * PUT /api/admin/external-reviews/[reviewId] - 리뷰 승인/거절
 *
 * Clean Architecture 구현 (Phase 8)
 * - GrantPointsUseCase 사용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { updateExternalReviewStatusSchema } from '@/lib/validations/review'
import { createGrantPointsUseCase } from '@/src/infrastructure/points/factories'
import { performSecurityCheck, logSuspiciousActivity } from '@/lib/services/securityService'
import type { PointTier } from '@/types/point'

interface RouteParams {
  params: Promise<{ reviewId: string }>
}

/**
 * 점수에 따른 포인트 등급 결정
 */
function determineTierByScore(tiers: PointTier[], score: number): PointTier {
  // 점수 내림차순 정렬
  const sortedTiers = [...tiers].sort((a, b) => b.min_score - a.min_score)

  // 점수 이상인 첫 번째 등급 선택
  return sortedTiers.find((t) => score >= t.min_score) || sortedTiers[sortedTiers.length - 1]
}

// GET: 특정 외부 리뷰 상세 조회
export const GET = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const supabase = await createServiceRoleClient()
  const { reviewId } = await routeParams.params

  const { data: review, error } = await supabase
    .from('external_reviews')
    .select(
      `
      id,
      user_id,
      report_id,
      blog_url,
      title_extracted,
      content_extracted,
      keyword_matched,
      status,
      payback_amount,
      payback_status,
      admin_comment,
      created_at,
      verified_at,
      profiles (
        email,
        name
      ),
      reports (
        id
      )
    `
    )
    .eq('id', reviewId)
    .single()

  if (error) {
    console.error('External review query error:', error)
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'External review not found' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Failed to fetch external review' }, { status: 500 })
  }

  const profile = Array.isArray(review.profiles) ? review.profiles[0] : review.profiles

  const formattedReview = {
    id: review.id,
    user_id: review.user_id,
    user_name: profile?.name || '이름 없음',
    user_email: profile?.email || '',
    report_id: review.report_id,
    blog_url: review.blog_url,
    title: review.title_extracted || '',
    content: review.content_extracted || '',
    keyword_matched: review.keyword_matched,
    status: review.status,
    payback_amount: review.payback_amount,
    payback_status: review.payback_status,
    admin_comment: review.admin_comment || '',
    created_at: review.created_at,
    verified_at: review.verified_at,
  }

  return NextResponse.json({
    success: true,
    external_review: formattedReview,
  })
})

// PUT: 외부 리뷰 승인/거절
export const PUT = withAdminAuth<RouteParams>(async (request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const supabase = await createServiceRoleClient()
  const { reviewId } = await routeParams.params

  // Request body 파싱
  const body = await request.json()

  // Zod 스키마 검증
  const validationResult = updateExternalReviewStatusSchema.safeParse(body)

  if (!validationResult.success) {
    const errors = validationResult.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }))
    return NextResponse.json(
      { error: 'Validation failed', details: errors },
      { status: 400 }
    )
  }

  const { status, payback_amount, admin_comment } = validationResult.data

  // 리뷰 정보 조회 (자동 등급 정보 포함)
  const { data: existingReview, error: checkError } = await supabase
    .from('external_reviews')
    .select(`
      id,
      status,
      user_id,
      report_id,
      auto_tier_score,
      auto_tier_id,
      tier_calculation
    `)
    .eq('id', reviewId)
    .single()

  if (checkError || !existingReview) {
    return NextResponse.json({ error: 'External review not found' }, { status: 404 })
  }

  // 업데이트 데이터 준비
  const updateData: Record<string, unknown> = {}

  if (status !== undefined) {
    updateData.status = status
    if (status === 'approved' || status === 'rejected') {
      updateData.verified_at = new Date().toISOString()
    }
  }

  if (payback_amount !== undefined) {
    updateData.payback_amount = payback_amount
  }

  if (admin_comment !== undefined) {
    updateData.admin_comment = admin_comment
  }

  // 리뷰 업데이트
  const { data: review, error: updateError } = await supabase
    .from('external_reviews')
    .update(updateData)
    .eq('id', reviewId)
    .select()
    .single()

  if (updateError) {
    console.error('External review update error:', updateError)
    return NextResponse.json({ error: 'Failed to update external review' }, { status: 500 })
  }

  // 승인된 경우, 포인트 지급
  let pointsResult: { success: boolean; error?: string; points?: number; tier_name?: string } | null = null

  if (status === 'approved') {
    // 1. 포인트 등급 정책 조회
    const { data: settingsData } = await supabase
      .from('admin_settings')
      .select('setting_value')
      .eq('setting_key', 'blog_review_point_tiers')
      .maybeSingle()

    const tiers: PointTier[] = settingsData?.setting_value?.tiers || []

    if (tiers.length === 0) {
      console.error('포인트 등급 정책이 설정되지 않았습니다')
      return NextResponse.json(
        { error: '포인트 등급 정책이 설정되지 않았습니다. 관리자 설정을 확인해주세요.' },
        { status: 500 }
      )
    }

    // 2. 자동 계산된 점수에 따른 등급 결정
    const autoScore = existingReview.auto_tier_score || 0
    const tier = determineTierByScore(tiers, autoScore)

    // 3. 보안 체크 (포인트 지급 전)
    const securityCheck = await performSecurityCheck(review.user_id, tier.points)

    if (securityCheck.blocked) {
      return NextResponse.json(
        {
          success: false,
          error: '보안 정책 위반으로 포인트 지급이 차단되었습니다.',
          security_reason: securityCheck.reason,
          security_description: securityCheck.description,
        },
        { status: 403 }
      )
    }

    if (securityCheck.suspicious) {
      // 의심 활동 로그 기록
      await logSuspiciousActivity(
        review.user_id,
        'rapid_point_accumulation',
        securityCheck.severity || 'medium',
        securityCheck.description || '의심스러운 포인트 적립 패턴 감지'
      )
    }

    // 4. 포인트 지급 (GrantPointsUseCase 사용)
    const grantUseCase = await createGrantPointsUseCase()
    const grantResult = await grantUseCase.execute({
      userId: review.user_id,
      amount: tier.points,
      transactionType: 'blog_review',
      referenceType: 'external_review',
      referenceId: reviewId,
      description: `블로그 리뷰 승인 - ${tier.name}`,
      metadata: {
        tier_id: tier.id,
        tier_name: tier.name,
        auto_score: autoScore,
        tier_calculation: existingReview.tier_calculation,
      },
    })

    if (grantResult.isOk()) {
      // payback_status 업데이트 (포인트 지급 완료)
      await supabase
        .from('external_reviews')
        .update({ payback_status: 'paid', payback_amount: tier.points })
        .eq('id', reviewId)

      pointsResult = {
        success: true,
        points: tier.points,
        tier_name: tier.name,
      }
    } else {
      const error = grantResult.getError()
      console.error('포인트 지급 실패:', error.message)
      pointsResult = {
        success: false,
        error: error.message,
      }
    }
  }

  return NextResponse.json({
    success: true,
    external_review: review,
    points_result: pointsResult
      ? {
          success: pointsResult.success,
          error: pointsResult.error,
          points: pointsResult.points,
          tier_name: pointsResult.tier_name,
        }
      : null,
  })
})
