/**
 * Payments API Route
 *
 * GET: 결제 내역 조회
 *
 * SOLID 원칙 적용:
 * - S: 결제 내역 조회 담당
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

/**
 * GET /api/admin/payments
 * 결제 내역 조회
 */
export const GET = withAdminAuth(async () => {
  const supabase = await createServiceRoleClient()

  // 결제 내역 조회
  const { data: payments, error } = await supabase
    .from('payments')
    .select(
      `
      id,
      order_id,
      amount,
      status,
      created_at,
      approved_at,
      user_id,
      category_id,
      profiles (
        email,
        name
      ),
      product_categories (
        name
      )
    `
    )
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Payments query error:', error)
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 })
  }

  // 응답 데이터 변환
  const formattedPayments = payments.map((payment) => {
    const profile = Array.isArray(payment.profiles) ? payment.profiles[0] : payment.profiles
    const category = Array.isArray(payment.product_categories) ? payment.product_categories[0] : payment.product_categories

    return {
      id: payment.id,
      user_id: payment.user_id,
      user_name: profile?.name || '이름 없음',
      user_email: profile?.email || '',
      order_id: payment.order_id,
      amount: payment.amount,
      status: payment.status,
      payment_method: '카드', // payment_method 컬럼이 DB에 없으므로 기본값
      category_id: payment.category_id,
      product_name: category?.name || '사주 풀이',
      created_at: payment.created_at,
      confirmed_at: payment.approved_at, // approved_at으로 매핑
    }
  })

  return NextResponse.json({
    success: true,
    payments: formattedPayments,
  })
})
