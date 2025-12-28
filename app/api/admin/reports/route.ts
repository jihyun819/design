/**
 * Reports API Route
 *
 * GET: 보고서 목록 조회
 *
 * SOLID 원칙 적용:
 * - S: 보고서 목록 조회 담당
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

/**
 * GET /api/admin/reports
 * 보고서 목록 조회
 */
export const GET = withAdminAuth(async () => {
  const supabase = await createServiceRoleClient()

  // 보고서 목록 조회
  const { data: reports, error } = await supabase
    .from('reports')
    .select(
      `
      id,
      user_id,
      payment_id,
      status,
      view_expiry_date,
      error_message,
      created_at,
      completed_at,
      profiles (
        email,
        name
      ),
      payments (
        order_id
      )
    `
    )
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Reports query error:', error)
    return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 })
  }

  // 응답 데이터 변환
  const formattedReports = reports.map((report) => {
    const profile = Array.isArray(report.profiles) ? report.profiles[0] : report.profiles
    const payment = Array.isArray(report.payments) ? report.payments[0] : report.payments

    return {
      id: report.id,
      user_id: report.user_id,
      user_name: profile?.name || '이름 없음',
      payment_id: report.payment_id,
      order_id: payment?.order_id || '',
      status: report.status,
      can_reaccess_until: report.view_expiry_date,
      error_message: report.error_message,
      created_at: report.created_at,
      completed_at: report.completed_at,
    }
  })

  return NextResponse.json({
    success: true,
    reports: formattedReports,
  })
})
