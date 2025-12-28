/**
 * 기프티콘 내역 API
 *
 * GET /api/mypage/giftcons
 */

import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser, createAdminClient } from '@/src/infrastructure/auth/authHelpers'
import type { MyGiftconsResponse, MyGiftiExchange } from '@/types/mypage'

export async function GET(request: NextRequest): Promise<NextResponse<MyGiftconsResponse | { error: string }>> {
  try {
    // 공통 인증 헬퍼 사용
    const authResult = await authenticateUser()

    if (authResult.isErr()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { user } = authResult.getValue()

    // Service role client로 DB 조회 (RLS 우회)
    const supabaseAdmin = createAdminClient()

    // 기프티콘 교환 내역 조회
    const { data: exchangesData, error: exchangesError } = await supabaseAdmin
      .from('gifti_exchanges')
      .select(`
        id,
        goods_code,
        goods_name,
        point_cost,
        phone_number,
        status,
        completed_at,
        created_at,
        error_message
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (exchangesError) {
      console.error('Gifti exchanges query error:', exchangesError)
      return NextResponse.json(
        { error: '기프티콘 내역을 불러오는데 실패했습니다' },
        { status: 500 }
      )
    }

    // 데이터 변환
    const exchanges: MyGiftiExchange[] = (exchangesData || []).map((exchange) => ({
      id: exchange.id,
      goodsCode: exchange.goods_code,
      goodsName: exchange.goods_name,
      pointCost: exchange.point_cost,
      phoneNumber: exchange.phone_number,
      status: exchange.status,
      completedAt: exchange.completed_at,
      createdAt: exchange.created_at,
      errorMessage: exchange.error_message,
    }))

    // 통계 계산
    const completedExchanges = exchanges.filter((e) => e.status === 'completed')
    const failedExchanges = exchanges.filter((e) => e.status === 'failed')
    const totalPointsUsed = completedExchanges.reduce((sum, e) => sum + e.pointCost, 0)

    return NextResponse.json({
      success: true,
      exchanges,
      stats: {
        totalExchanges: exchanges.length,
        completedCount: completedExchanges.length,
        failedCount: failedExchanges.length,
        totalPointsUsed,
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
