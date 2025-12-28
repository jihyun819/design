/**
 * 포인트 잔액 조회 API
 *
 * GET /api/points/balance
 *
 * Clean Architecture 구현 (Phase 8)
 * - GetBalanceUseCase 사용
 */

import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser } from '@/src/infrastructure/auth/authHelpers'
import { createGetBalanceUseCase } from '@/src/infrastructure/points/factories'

export async function GET(_request: NextRequest) {
  try {
    // 1. 인증
    const authResult = await authenticateUser()

    if (authResult.isErr()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { user } = authResult.getValue()

    // 2. UseCase 생성 및 실행
    const useCase = await createGetBalanceUseCase()
    const result = await useCase.execute({ userId: user.id })

    if (result.isErr()) {
      const error = result.getError()
      console.error('Get point balance error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const output = result.getValue()

    // 3. 응답 반환
    return NextResponse.json({
      success: true,
      balance: output.balance,
      formattedBalance: output.formattedBalance,
    })
  } catch (error) {
    console.error('Get point balance error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
