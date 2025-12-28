import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { checkAdminAuth } from '@/lib/admin'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ reportId: string }> }
) {
  try {
    const cookieStore = await cookies()
    const { reportId } = await params

    // 1. 관리자 권한 체크 (먼저 체크)
    const { isAdmin: adminAuth } = await checkAdminAuth()

    // 2. 일반 사용자 인증 (관리자가 아닌 경우에만 필요)
    let userId: string | null = null

    if (!adminAuth) {
      // Supabase client 생성
      const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          cookies: {
            getAll() {
              return cookieStore.getAll()
            },
            setAll(cookiesToSet) {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              )
            },
          },
        }
      )

      // Supabase Auth 체크 (Google, Kakao)
      const {
        data: { user: supabaseUser },
      } = await supabase.auth.getUser()

      if (supabaseUser) {
        userId = supabaseUser.id
      } else {
        // NextAuth 세션 체크 (Naver)
        const session = await getServerSession(authOptions)
        if (session?.user?.id) {
          userId = session.user.id
        }
      }

      if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
    }

    // Service role client로 DB 조회 (RLS 우회)
    const supabaseAdmin = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        cookies: {
          getAll() { return [] },
          setAll() {},
        },
      }
    )

    // 보고서 조회 (섹션, 결제 정보, 사주 데이터, L3 콘텐츠 포함) - Admin client 사용
    const { data: report, error: reportError } = await supabaseAdmin
      .from('reports')
      .select(
        `
        id,
        user_id,
        payment_id,
        status,
        view_expiry_date,
        created_at,
        completed_at,
        saju_data,
        topic_recommendations,
        content,
        report_sections (
          id,
          title,
          content,
          order_index,
          category_id
        ),
        payments (
          order_id,
          amount,
          category_id,
          product_categories (
            id,
            name
          )
        )
      `
      )
      .eq('id', reportId)
      .single()

    if (reportError) {
      console.error('Report query error:', reportError)
      if (reportError.code === 'PGRST116') {
        return NextResponse.json({ error: 'Report not found' }, { status: 404 })
      }
      return NextResponse.json({ error: 'Failed to fetch report' }, { status: 500 })
    }

    // 소유권 확인 (관리자는 우회)
    if (!adminAuth && report.user_id !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // 응답 데이터 변환
    const payment = Array.isArray(report.payments) ? report.payments[0] : report.payments
    const category = payment?.product_categories
    const categoryData = Array.isArray(category) ? category[0] : category

    // 섹션 정렬 (order_index 기준)
    const sections = (report.report_sections || []).sort(
      (a, b) => (a.order_index || 0) - (b.order_index || 0)
    )

    // L3 콘텐츠 추출 (reports.content에 저장된 L3ReportResult)
    const l3Content = report.content as Record<string, unknown> | null
    const lifestyleCurations = (l3Content?.lifestyle_curations as unknown[]) || []
    const shopRecommendations = (l3Content?.shop_recommendations as unknown[]) || []
    const interactiveQuestions = (l3Content?.interactive_questions as unknown[]) || []

    const formattedReport = {
      id: report.id,
      payment_id: report.payment_id,
      order_id: payment?.order_id || '',
      amount: payment?.amount || 0,
      product_name: categoryData?.name || '사주 풀이',
      status: report.status,
      reopen_until: report.view_expiry_date,
      created_at: report.created_at,
      completed_at: report.completed_at,
      category: null, // 카테고리는 섹션 레벨에 있음
      saju_data: report.saju_data || null, // L1 만세력 결과 (사주팔자, 대운)
      topic_recommendations: report.topic_recommendations || null, // 주제 추천 (yearly 전용)
      // L3 콘텐츠 (라이프스타일 큐레이션, 상품 추천, 대화형 질문)
      lifestyle_curations: lifestyleCurations,
      shop_recommendations: shopRecommendations,
      interactive_questions: interactiveQuestions,
      sections: sections.map((section) => ({
        id: section.id,
        title: section.title,
        content: section.content,
        order: section.order_index || 0,
        category_id: section.category_id,
      })),
    }

    return NextResponse.json({
      success: true,
      report: formattedReport,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
