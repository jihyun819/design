import { NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

export const GET = withAdminAuth(async () => {
  const supabase = await createServiceRoleClient()

  // 사용자 목록 조회 (결제/보고서 통계 포함)
  const { data: users, error } = await supabase
    .from('profiles')
    .select(
      `
      id,
      email,
      name,
      created_at,
      payments (
        id,
        amount,
        status
      ),
      reports (
        id,
        status,
        content,
        created_at
      )
    `
    )
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Users query error:', error)
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }

  // 통계 계산
  const formattedUsers = users.map((user) => {
    const payments = user.payments || []
    const reports = user.reports || []

    // 완료된 보고서 중 가장 최근 것에서 사주 유형 추출
    const completedReports = reports
      .filter((r) => r.status === 'completed' && r.content)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    let sajuType: string | undefined
    if (completedReports.length > 0) {
      const content = completedReports[0].content as Record<string, unknown>
      const l3Result = content?.l3_result as Record<string, unknown> | undefined
      const strength = l3Result?.strength as Record<string, unknown> | undefined
      sajuType = strength?.level as string | undefined
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name || '이름 없음',
      provider: 'email', // profiles 테이블에 provider 컬럼이 없으므로 기본값 사용
      total_payments: payments.filter((p) => p.status === 'completed').length,
      total_amount: payments
        .filter((p) => p.status === 'completed')
        .reduce((sum, p) => sum + (p.amount || 0), 0),
      total_reports: reports.length,
      created_at: user.created_at,
      saju_type: sajuType,
    }
  })

  return NextResponse.json({
    success: true,
    users: formattedUsers,
  })
})
