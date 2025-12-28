/**
 * GET /api/referral/discount
 *
 * 사용 가능한 할인 토큰 조회
 */

import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser } from '@/infrastructure/auth/authHelpers'
import { createGetAvailableDiscountUseCase } from '@/infrastructure/referral'
import { AvailableDiscountResponse } from '@/types/referral'

export async function GET(request: NextRequest) {
  try {
    // 1. 인증 확인
    const authResult = await authenticateUser()
    if (authResult.isErr()) {
      return NextResponse.json(
        { error: '로그인이 필요합니다' },
        { status: 401 }
      )
    }

    const { user } = authResult.getValue()
    const userId = user.id

    // 2. UseCase 실행
    const useCase = await createGetAvailableDiscountUseCase()
    const result = await useCase.execute({ userId })

    if (result.isErr()) {
      const error = result.getError()
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    const { hasDiscount, token } = result.getValue()

    const response: AvailableDiscountResponse = {
      hasDiscount,
      token: token ? {
        id: token.id,
        discountAmount: token.discountAmount,
        discountType: token.discountType as 'fixed' | 'percent',
        expiresAt: token.expiresAt.toISOString(),
        remainingTime: token.getRemainingTimeFormatted(),
        tokenType: token.tokenType,
        description: token.description,
      } : undefined,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('할인 토큰 조회 오류:', error)
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}
