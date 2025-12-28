import { NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

export const GET = withAdminAuth(async () => {
  const supabase = await createServiceRoleClient()

  // 병렬로 모든 통계 조회
  const [
    profilesResult,
    paymentsResult,
    reportsResult,
    reviewsResult,
    dailyStatsResult,
    // 추가 통계
    blogPostsResult,
    externalReviewsResult,
    categoriesResult,
    popupsResult,
    questionsResult,
    todayUsersResult,
    todayReportsResult,
  ] = await Promise.all([
    // 전체 사용자 수
    supabase.from('profiles').select('id', { count: 'exact', head: true }),

    // 전체 결제 (금액 포함)
    supabase.from('payments').select('amount, status, created_at'),

    // 전체 보고서 (상태별)
    supabase.from('reports').select('status'),

    // 평균 별점
    supabase.from('reviews').select('rating'),

    // 최근 7일 일일 통계
    supabase
      .from('payments')
      .select('created_at, amount')
      .eq('status', 'completed')
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: true }),

    // 블로그 글 통계
    supabase.from('blog_posts').select('is_published'),

    // 외부 리뷰 통계 (상태별)
    supabase.from('external_reviews').select('status'),

    // 상품 통계
    supabase.from('product_categories').select('is_active'),

    // 프로모션 팝업 통계
    supabase.from('promotion_popups').select('is_active'),

    // 질문 통계
    supabase.from('custom_questions').select('is_active'),

    // 오늘 가입한 사용자
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', new Date(new Date().setHours(0, 0, 0, 0)).toISOString()),

    // 오늘 완료된 보고서
    supabase
      .from('reports')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'completed')
      .gte('completed_at', new Date(new Date().setHours(0, 0, 0, 0)).toISOString()),
  ])

  // 에러 체크 (기존)
  if (profilesResult.error) throw new Error('Failed to fetch users')
  if (paymentsResult.error) throw new Error('Failed to fetch payments')
  if (reportsResult.error) throw new Error('Failed to fetch reports')
  if (reviewsResult.error) throw new Error('Failed to fetch reviews')
  if (dailyStatsResult.error) throw new Error('Failed to fetch daily stats')
  // 추가 통계 에러는 무시 (데이터가 없어도 0으로 처리)

  // 통계 계산
  const totalUsers = profilesResult.count || 0

  const payments = paymentsResult.data || []
  const completedPayments = payments.filter((p) => p.status === 'completed')
  const totalPayments = completedPayments.length
  const totalRevenue = completedPayments.reduce((sum, p) => sum + (p.amount || 0), 0)

  const reports = reportsResult.data || []
  const totalReports = reports.length
  const pendingReports = reports.filter((r) => r.status === 'pending').length
  const completedReports = reports.filter((r) => r.status === 'completed').length

  const reviews = reviewsResult.data || []
  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0

  // 추가 통계 계산
  const blogPosts = blogPostsResult.data || []
  const totalBlogPosts = blogPosts.length
  const publishedBlogPosts = blogPosts.filter((p) => p.is_published).length

  const externalReviews = externalReviewsResult.data || []
  const externalReviewStats = {
    total: externalReviews.length,
    pending: externalReviews.filter((r) => r.status === 'pending' || r.status === 'pending_verification').length,
    manual_review: externalReviews.filter((r) => r.status === 'manual_review').length,
    approved: externalReviews.filter((r) => r.status === 'approved').length,
    rejected: externalReviews.filter((r) => r.status === 'rejected').length,
  }

  const categories = categoriesResult.data || []
  const totalCategories = categories.length
  const activeCategories = categories.filter((c) => c.is_active).length

  const popups = popupsResult.data || []
  const totalPopups = popups.length
  const activePopups = popups.filter((p) => p.is_active).length

  const questions = questionsResult.data || []
  const totalQuestions = questions.length
  const activeQuestions = questions.filter((q) => q.is_active).length

  const todayNewUsers = todayUsersResult.count || 0
  const todayCompletedReports = todayReportsResult.count || 0

  // 일일 통계 계산 (최근 7일)
  const dailyStats = []
  for (let i = 6; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    date.setHours(0, 0, 0, 0)

    const nextDate = new Date(date)
    nextDate.setDate(nextDate.getDate() + 1)

    const dayPayments = (dailyStatsResult.data || []).filter((p) => {
      const createdAt = new Date(p.created_at)
      return createdAt >= date && createdAt < nextDate
    })

    dailyStats.push({
      date: date.toISOString().split('T')[0],
      payments: dayPayments.length,
      revenue: dayPayments.reduce((sum, p) => sum + (p.amount || 0), 0),
    })
  }

  return NextResponse.json({
    success: true,
    summary: {
      // 기존 통계
      total_users: totalUsers,
      total_payments: totalPayments,
      total_revenue: totalRevenue,
      average_rating: averageRating,
      total_reports: totalReports,
      pending_reports: pendingReports,
      completed_reports: completedReports,
      // 추가 통계
      blog_posts: {
        total: totalBlogPosts,
        published: publishedBlogPosts,
      },
      external_reviews: externalReviewStats,
      categories: {
        total: totalCategories,
        active: activeCategories,
      },
      popups: {
        total: totalPopups,
        active: activePopups,
      },
      questions: {
        total: totalQuestions,
        active: activeQuestions,
      },
      today: {
        new_users: todayNewUsers,
        completed_reports: todayCompletedReports,
      },
    },
    daily_stats: dailyStats,
  })
})
