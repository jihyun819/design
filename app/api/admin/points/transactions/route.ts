/**
 * Admin Points Transactions API
 *
 * GET /api/admin/points/transactions
 *
 * Clean Architecture 적용:
 * - withAdminAuth 미들웨어로 인증 처리
 * - Supabase 직접 사용 (복잡한 필터링/조인)
 */

import { NextRequest, NextResponse } from 'next/server'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import type { AdminPointTransaction } from '@/types/admin'

export const GET = withAdminAuth(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')
  const userId = searchParams.get('user_id')
  const transactionType = searchParams.get('type')
  const dateFrom = searchParams.get('date_from')
  const dateTo = searchParams.get('date_to')

  const supabase = await createServiceRoleClient()

  // 기본 쿼리
  let query = supabase
    .from('point_transactions')
    .select(
      `
      id,
      user_id,
      amount,
      balance_after,
      transaction_type,
      description,
      reference_type,
      reference_id,
      metadata,
      created_at,
      profiles!inner (
        name,
        email
      )
    `,
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })

  // 필터 적용
  if (userId) {
    query = query.eq('user_id', userId)
  }

  if (transactionType) {
    query = query.eq('transaction_type', transactionType)
  }

  if (dateFrom) {
    query = query.gte('created_at', dateFrom)
  }

  if (dateTo) {
    // dateTo 끝에 시간 추가 (해당 날짜 전체 포함)
    query = query.lte('created_at', `${dateTo}T23:59:59.999Z`)
  }

  // 페이지네이션
  const from = (page - 1) * limit
  const to = from + limit - 1
  query = query.range(from, to)

  const { data: transactions, error, count } = await query

  if (error) {
    console.error('Transactions query error:', error)
    return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 })
  }

  // 포맷팅된 거래 내역
  const formattedTransactions: AdminPointTransaction[] = (transactions || []).map((tx) => {
    const profile = tx.profiles as { name?: string; email?: string } | null
    return {
      id: tx.id,
      user_id: tx.user_id,
      user_name: profile?.name,
      user_email: profile?.email,
      amount: tx.amount,
      balance_after: tx.balance_after,
      transaction_type: tx.transaction_type,
      description: tx.description,
      reference_type: tx.reference_type,
      reference_id: tx.reference_id,
      metadata: tx.metadata as Record<string, unknown>,
      created_at: tx.created_at,
    }
  })

  return NextResponse.json({
    success: true,
    transactions: formattedTransactions,
    pagination: {
      page,
      limit,
      total: count || 0,
      total_pages: Math.ceil((count || 0) / limit),
    },
  })
})
