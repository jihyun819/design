/**
 * GET /api/referral/code
 *
 * 사용자의 레퍼럴 코드 조회 (없으면 생성)
 */

import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser } from '@/infrastructure/auth/authHelpers'
import { createGenerateReferralCodeUseCase } from '@/infrastructure/referral'
import { ReferralCodeResponse } from '@/types/referral'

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
    const useCase = await createGenerateReferralCodeUseCase()
    const result = await useCase.execute({ userId })

    if (result.isErr()) {
      const error = result.getError()
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: 400 }
      )
    }

    const { code, shareUrl } = result.getValue()

    // 3. 통계 조회 (별도 호출)
    const { createGetReferralHistoryUseCase } = await import('@/infrastructure/referral')
    const historyUseCase = await createGetReferralHistoryUseCase()
    const historyResult = await historyUseCase.execute({ userId })

    const stats = historyResult.isOk()
      ? historyResult.getValue().stats
      : { totalReferrals: 0, completedReferrals: 0, pendingReferrals: 0, totalPointsEarned: 0 }

    const response: ReferralCodeResponse = {
      code,
      shareUrl,
      stats,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('레퍼럴 코드 조회 오류:', error)
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}
