/**
 * 기프티쇼 비즈머니 잔액 조회 API (관리자 전용)
 *
 * GET /api/admin/giftishow/balance
 */

import { NextResponse } from 'next/server'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { getGiftishowBalance } from '@/lib/apis/giftishowClient'

export const GET = withAdminAuth(async () => {
  // 기프티쇼 비즈머니 잔액 조회
  const result = await getGiftishowBalance()

  if (!result.success) {
    return NextResponse.json(
      { error: result.error || '잔액 조회 실패' },
      { status: 500 }
    )
  }

  return NextResponse.json({
    success: true,
    balance: result.balance,
  })
})
