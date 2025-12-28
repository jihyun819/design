/**
 * 포인트 내역 조회 API
 *
 * GET /api/points/history?limit=50&offset=0
 *
 * Clean Architecture 구현 (Phase 8)
 * - GetTransactionHistoryUseCase 사용
 */

import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser } from '@/src/infrastructure/auth/authHelpers'
import { createGetTransactionHistoryUseCase } from '@/src/infrastructure/points/factories'

export async function GET(request: NextRequest) {
  try {
    // 1. 인증
    const authResult = await authenticateUser()

    if (authResult.isErr()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { user } = authResult.getValue()

    // 2. 쿼리 파라미터 파싱
    const searchParams = request.nextUrl.searchParams
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const offset = parseInt(searchParams.get('offset') || '0', 10)
    const transactionType = searchParams.get('type') || undefined

    // 3. UseCase 생성 및 실행
    const useCase = await createGetTransactionHistoryUseCase()
    const result = await useCase.execute({
      userId: user.id,
      limit,
      offset,
      transactionType,
    })

    if (result.isErr()) {
      const error = result.getError()
      console.error('Get point history error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const output = result.getValue()

    // 4. 응답 반환
    return NextResponse.json({
      success: true,
      transactions: output.transactions,
      total: output.total,
      hasMore: output.hasMore,
    })
  } catch (error) {
    console.error('Get point history error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
