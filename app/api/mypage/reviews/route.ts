/**
 * 내 리뷰 목록 API
 *
 * GET /api/mypage/reviews
 */

import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser, createAdminClient } from '@/src/infrastructure/auth/authHelpers'
import type { MyReviewsResponse, MyInternalReview, MyExternalReview, ExternalReviewDisplayStatus, ReportReviewStatus } from '@/types/mypage'

// ============================================
// Supabase 쿼리 결과 타입 정의
// ============================================

/**
 * 내부 리뷰 조회 결과 (reviews 테이블 + reports 조인)
 */
interface InternalReviewQueryResult {
  id: string
  rating: number
  comment: string | null
  is_public: boolean
  created_at: string
  reports: ReportWithPayments | null
}

/**
 * 보고서 + 결제 정보 (조인 결과)
 */
interface ReportWithPayments {
  payments: PaymentWithCategory | null
}

/**
 * 결제 + 카테고리 정보 (조인 결과)
 */
interface PaymentWithCategory {
  product_categories: ProductCategory | ProductCategory[] | null
}

/**
 * 상품 카테고리 정보
 */
interface ProductCategory {
  name: string
}

/**
 * 리뷰 기본 정보
 */
interface ReviewBasicInfo {
  id: string
  rating: number
}

// 외부 리뷰 상태를 표시용 상태로 매핑
function mapExternalStatus(dbStatus: string): ExternalReviewDisplayStatus {
  switch (dbStatus) {
    case 'approved':
      return 'approved'
    case 'rejected':
      return 'rejected'
    case 'pending':
    case 'pending_verification':
    case 'verified':
    case 'manual_review':
    default:
      return 'pending'
  }
}

// 등급 이름 매핑
const TIER_NAMES: Record<string, string> = {
  tier_a: 'A등급 (5,000P)',
  tier_b: 'B등급 (3,000P)',
  tier_c: 'C등급 (1,000P)',
}

export async function GET(request: NextRequest): Promise<NextResponse<MyReviewsResponse | { error: string }>> {
  try {
    // 공통 인증 헬퍼 사용
    const authResult = await authenticateUser()

    if (authResult.isErr()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { user } = authResult.getValue()
    const userId = user.id

    // Service role client로 DB 조회 (RLS 우회)
    const supabaseAdmin = createAdminClient()

    // 내부 리뷰 조회
    const { data: internalReviewsData, error: internalError } = await supabaseAdmin
      .from('reviews')
      .select(`
        id,
        rating,
        comment,
        is_public,
        created_at,
        reports (
          payments (
            product_categories (
              name
            )
          )
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (internalError) {
      console.error('Internal reviews query error:', internalError)
    }

    // 외부 리뷰 조회 (point_transactions와 FK 관계 없음 - 별도 조회)
    const { data: externalReviewsData, error: externalError } = await supabaseAdmin
      .from('external_reviews')
      .select(`
        id,
        blog_url,
        title_extracted,
        status,
        auto_tier_id,
        auto_tier_score,
        admin_comment,
        created_at,
        verified_at
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (externalError) {
      console.error('External reviews query error:', externalError)
    }

    // 외부 리뷰별 포인트 트랜잭션 조회 (수동 조인)
    const externalReviewIds = (externalReviewsData || []).map(r => r.id)
    let pointTransactionsMap: Record<string, number> = {}

    if (externalReviewIds.length > 0) {
      const { data: pointTxData } = await supabaseAdmin
        .from('point_transactions')
        .select('reference_id, amount')
        .eq('reference_type', 'external_review')
        .in('reference_id', externalReviewIds)

      // reference_id별 포인트 합산
      pointTransactionsMap = (pointTxData || []).reduce((acc, tx) => {
        const refId = tx.reference_id as string
        acc[refId] = (acc[refId] || 0) + (tx.amount || 0)
        return acc
      }, {} as Record<string, number>)
    }

    // 내부 리뷰 변환
    const internalReviews: MyInternalReview[] = (internalReviewsData || []).map((review) => {
      const typedReview = review as InternalReviewQueryResult
      const reports = typedReview.reports
      const payments = reports?.payments
      const categories = payments?.product_categories
      const categoryName = Array.isArray(categories) ? categories[0]?.name : categories?.name

      return {
        id: typedReview.id,
        type: 'internal' as const,
        rating: typedReview.rating,
        comment: typedReview.comment,
        isPublic: typedReview.is_public,
        createdAt: typedReview.created_at,
        reportName: categoryName || '사주 풀이',
      }
    })

    // 외부 리뷰 변환 (수동 조인된 포인트 맵 사용)
    const externalReviews: MyExternalReview[] = (externalReviewsData || []).map((review) => {
      const earnedPoints = pointTransactionsMap[review.id] || null

      return {
        id: review.id,
        type: 'external' as const,
        blogUrl: review.blog_url,
        titleExtracted: review.title_extracted,
        status: mapExternalStatus(review.status),
        tierId: review.auto_tier_id,
        tierName: review.auto_tier_id ? TIER_NAMES[review.auto_tier_id] || review.auto_tier_id : null,
        tierScore: review.auto_tier_score,
        pointsEarned: earnedPoints,
        adminComment: review.admin_comment,
        createdAt: review.created_at,
        verifiedAt: review.verified_at,
      }
    })

    // 완료된 보고서 목록 조회 (리뷰 작성 가능한 보고서)
    // point_transactions 조인 제거 - FK 관계 없음
    const { data: reportsData, error: reportsError } = await supabaseAdmin
      .from('reports')
      .select(`
        id,
        created_at,
        payments (
          id,
          product_categories (
            name
          )
        ),
        reviews (
          id,
          rating
        ),
        external_reviews (
          id,
          status
        )
      `)
      .eq('user_id', userId)
      .eq('status', 'completed')
      .order('created_at', { ascending: false })

    if (reportsError) {
      console.error('Reports query error:', reportsError)
    }

    // 보고서에 연결된 외부 리뷰 ID 수집 및 포인트 조회
    const reportExternalReviewIds: string[] = []
    ;(reportsData || []).forEach((report) => {
      const extReviews = (report as { external_reviews?: { id: string }[] }).external_reviews
      if (extReviews) {
        extReviews.forEach((er) => reportExternalReviewIds.push(er.id))
      }
    })

    let reportPointsMap: Record<string, number> = {}
    if (reportExternalReviewIds.length > 0) {
      const { data: reportPointTxData } = await supabaseAdmin
        .from('point_transactions')
        .select('reference_id, amount')
        .eq('reference_type', 'external_review')
        .in('reference_id', reportExternalReviewIds)

      reportPointsMap = (reportPointTxData || []).reduce((acc, tx) => {
        const refId = tx.reference_id as string
        acc[refId] = (acc[refId] || 0) + (tx.amount || 0)
        return acc
      }, {} as Record<string, number>)
    }

    // 보고서별 리뷰 현황 변환 타입 (point_transactions 제외)
    interface ReportQueryResultSimple {
      id: string
      created_at: string
      payments: PaymentWithCategory | null
      reviews: ReviewBasicInfo[]
      external_reviews: { id: string; status: string }[]
    }

    // 보고서별 리뷰 현황 변환
    const reportReviewStatuses: ReportReviewStatus[] = (reportsData || []).map((report) => {
      const typedReport = report as ReportQueryResultSimple
      const payments = typedReport.payments
      const categories = payments?.product_categories
      const productName = Array.isArray(categories) ? categories[0]?.name : categories?.name

      const internalReviewData = typedReport.reviews
      const externalReviewData = typedReport.external_reviews

      const hasInternal = internalReviewData && internalReviewData.length > 0
      const hasExternal = externalReviewData && externalReviewData.length > 0

      let externalStatus: ExternalReviewDisplayStatus | undefined
      let externalPoints: number | null = null

      if (hasExternal) {
        const extReview = externalReviewData[0]
        externalStatus = mapExternalStatus(extReview.status)
        externalPoints = reportPointsMap[extReview.id] || null
      }

      return {
        reportId: typedReport.id,
        reportName: productName || '사주 풀이',
        productName: productName || '사주 풀이',
        purchasedAt: typedReport.created_at,
        internalReview: {
          hasReview: hasInternal,
          reviewId: hasInternal ? internalReviewData[0].id : undefined,
          rating: hasInternal ? internalReviewData[0].rating : undefined,
        },
        externalReview: {
          hasReview: hasExternal,
          reviewId: hasExternal ? externalReviewData[0].id : undefined,
          status: externalStatus,
          pointsEarned: externalPoints,
        },
      }
    })

    // 통계 계산
    const pendingCount = externalReviews.filter((r) => r.status === 'pending').length
    const approvedCount = externalReviews.filter((r) => r.status === 'approved').length
    const rejectedCount = externalReviews.filter((r) => r.status === 'rejected').length
    const totalPointsEarned = externalReviews
      .filter((r) => r.status === 'approved' && r.pointsEarned)
      .reduce((sum, r) => sum + (r.pointsEarned || 0), 0)

    return NextResponse.json({
      success: true,
      internalReviews,
      externalReviews,
      reportReviewStatuses,
      stats: {
        totalInternal: internalReviews.length,
        totalExternal: externalReviews.length,
        totalPointsEarned,
        pendingCount,
        approvedCount,
        rejectedCount,
      },
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
