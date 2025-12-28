import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser, createAdminClient } from '@/src/infrastructure/auth/authHelpers'

export async function GET(request: NextRequest) {
  try {
    // 공통 인증 헬퍼 사용
    const authResult = await authenticateUser()

    if (authResult.isErr()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { user } = authResult.getValue()

    // Service role client로 DB 조회 (RLS 우회)
    const supabaseAdmin = createAdminClient()

    // 사용자의 보고서 목록 조회 (결제 정보와 조인) - Admin client 사용 (RLS 우회)
    const { data: reports, error: reportsError } = await supabaseAdmin
      .from('reports')
      .select(
        `
        id,
        payment_id,
        status,
        view_expiry_date,
        created_at,
        completed_at,
        payments (
          order_id,
          amount,
          category_id,
          product_categories (
            name
          )
        )
      `
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (reportsError) {
      console.error('Reports query error:', reportsError)
      return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 })
    }

    // 응답 데이터 변환 (ReportCardData 형식)
    const formattedReports = reports.map((report) => {
      const payment = Array.isArray(report.payments) ? report.payments[0] : report.payments
      const category = payment?.product_categories
      const categoryData = Array.isArray(category) ? category[0] : category

      return {
        id: report.id,
        categoryName: categoryData?.name || '사주 풀이',
        status: report.status,
        createdAt: report.created_at,
        completedAt: report.completed_at,
        reopenUntil: report.view_expiry_date,
      }
    })

    return NextResponse.json({
      success: true,
      reports: formattedReports,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
