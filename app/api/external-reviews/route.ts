import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { submitExternalReviewSchema } from '@/lib/validations/review'
import {
  attemptQuickVerification,
  getStatusMessage,
} from '@/lib/services/verificationService'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import type { TierCalculation } from '@/types/review'

// POST: 외부 블로그 리뷰 제출
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()

    // 인증 확인 (Supabase Auth 먼저, 없으면 NextAuth 체크)
    let userId: string | null = null

    // 1. Supabase Auth 체크 (Google, Kakao, Apple)
    const {
      data: { user: supabaseUser },
      error: authError,
    } = await supabase.auth.getUser()

    if (supabaseUser) {
      userId = supabaseUser.id
    } else {
      // 2. NextAuth 세션 체크 (Naver)
      const session = await getServerSession(authOptions)
      if (session?.user?.id) {
        userId = session.user.id
      }
    }

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Request body 파싱
    const body = await request.json()

    // Zod 스키마 검증
    const validationResult = submitExternalReviewSchema.safeParse(body)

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

    const { report_id, blog_url } = validationResult.data

    // report_id가 있는 경우에만 보고서 소유권 확인
    if (report_id) {
      const { data: report, error: reportError } = await supabase
        .from('reports')
        .select('id, user_id, status')
        .eq('id', report_id)
        .single()

      if (reportError || !report) {
        return NextResponse.json({ error: 'Report not found' }, { status: 404 })
      }

      if (report.user_id !== userId) {
        return NextResponse.json({ error: 'Forbidden: Not your report' }, { status: 403 })
      }

      // 보고서가 완료된 경우에만 리뷰 가능
      if (report.status !== 'completed') {
        return NextResponse.json(
          { error: 'Cannot submit review for incomplete report' },
          { status: 400 }
        )
      }
    }

    // 같은 URL로 이미 제출했는지 확인 (같은 사용자 기준)
    const { data: existingUrlReview } = await supabase
      .from('external_reviews')
      .select('id')
      .eq('blog_url', blog_url)
      .eq('user_id', userId)
      .single()

    if (existingUrlReview) {
      return NextResponse.json(
        { error: '이미 제출한 블로그 URL입니다.' },
        { status: 400 }
      )
    }

    // 보고서가 있는 경우, 해당 보고서에 대해 이미 외부 리뷰를 제출했는지 확인
    if (report_id) {
      const { data: existingReportReview } = await supabase
        .from('external_reviews')
        .select('id')
        .eq('report_id', report_id)
        .eq('user_id', userId)
        .single()

      if (existingReportReview) {
        return NextResponse.json(
          { error: '이 보고서에 대한 블로그 리뷰는 이미 제출하셨습니다. 보고서별로 1회만 리뷰를 등록할 수 있습니다.' },
          { status: 400 }
        )
      }
    }

    // 빠른 자동 검증 시도 (10초 타임아웃)
    const verificationResult = await attemptQuickVerification(blog_url)

    // 검증 결과에 따른 초기 데이터 설정
    let initialStatus = 'pending_verification'
    let titleExtracted: string | null = null
    let contentExtracted: string | null = null
    let keywordMatched: string[] = []
    let autoTierScore: number | null = null
    let tierCalculation: TierCalculation | null = null

    if (verificationResult.success && verificationResult.crawlResult) {
      initialStatus = verificationResult.status
      titleExtracted = verificationResult.crawlResult.title || null
      contentExtracted = verificationResult.crawlResult.content_preview || null
      keywordMatched = verificationResult.crawlResult.keywords_matched || []
      autoTierScore = verificationResult.crawlResult.tier_score || null
      
      // tier_calculation: 체크리스트 결과 및 점수 정보
      if (verificationResult.crawlResult.checklist_result) {
        tierCalculation = {
          score: autoTierScore,
          checklist_passed: verificationResult.crawlResult.checklist_result.passed,
          rule_results: verificationResult.crawlResult.checklist_result.rule_results,
        }
      }
    }

    // 외부 리뷰 생성
    const { data: externalReview, error: reviewError } = await supabase
      .from('external_reviews')
      .insert({
        user_id: userId,
        report_id: report_id || null,  // report_id 없으면 null
        blog_url,
        title_extracted: titleExtracted,
        content_extracted: contentExtracted,
        keyword_matched: keywordMatched,
        status: initialStatus,
        auto_tier_score: autoTierScore,
        tier_calculation: tierCalculation,
        payback_amount: null, // 관리자 승인 시 설정
        payback_status: 'pending',
        admin_comment: null,
        retry_count: verificationResult.success ? 0 : 1,
        last_retry_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (reviewError) {
      console.error('External review creation error:', reviewError)
      return NextResponse.json({ error: 'Failed to submit external review' }, { status: 500 })
    }

    // 사용자 친화적 메시지 생성
    const userMessage = getStatusMessage(verificationResult.status)

    return NextResponse.json(
      {
        success: true,
        message: userMessage,
        external_review: externalReview,
        verification_status: verificationResult.status,
        checklist_result: verificationResult.crawlResult?.checklist_result || null,  // NEW: 체크리스트 결과 포함
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// GET: 내 외부 리뷰 목록 조회
export async function GET() {
  try {
    const supabase = await createServerSupabaseClient()

    // 인증 확인 (Supabase Auth 먼저, 없으면 NextAuth 체크)
    let userId: string | null = null

    // 1. Supabase Auth 체크 (Google, Kakao, Apple)
    const {
      data: { user: supabaseUser },
      error: authError,
    } = await supabase.auth.getUser()

    if (supabaseUser) {
      userId = supabaseUser.id
    } else {
      // 2. NextAuth 세션 체크 (Naver)
      const session = await getServerSession(authOptions)
      if (session?.user?.id) {
        userId = session.user.id
      }
    }

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 내 외부 리뷰 조회
    const { data: externalReviews, error } = await supabase
      .from('external_reviews')
      .select(
        `
        id,
        report_id,
        blog_url,
        title_extracted,
        keyword_matched,
        status,
        payback_amount,
        payback_status,
        admin_comment,
        created_at,
        verified_at,
        reports (
          id
        )
      `
      )
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('External reviews query error:', error)
      return NextResponse.json({ error: 'Failed to fetch external reviews' }, { status: 500 })
    }

    // 응답 데이터 변환
    const formattedReviews = externalReviews.map((review) => ({
      id: review.id,
      report_id: review.report_id,
      blog_url: review.blog_url,
      title: review.title_extracted || '',
      keyword_matched: review.keyword_matched,
      status: review.status,
      payback_amount: review.payback_amount,
      payback_status: review.payback_status,
      admin_comment: review.admin_comment || '',
      created_at: review.created_at,
      verified_at: review.verified_at,
    }))

    return NextResponse.json({
      success: true,
      external_reviews: formattedReviews,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
