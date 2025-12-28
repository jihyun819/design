/**
 * POST /api/referral/apply
 *
 * 레퍼럴 코드 적용 (피초대자)
 */

import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser } from '@/infrastructure/auth/authHelpers'
import { createApplyReferralCodeUseCase } from '@/infrastructure/referral'
import { ApplyReferralCodeRequest, ApplyReferralCodeResponse } from '@/types/referral'

export async function POST(request: NextRequest) {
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

    // 2. 요청 파싱
    const body = await request.json() as ApplyReferralCodeRequest
    if (!body.code) {
      return NextResponse.json(
        { error: '초대 코드를 입력해주세요' },
        { status: 400 }
      )
    }

    // 3. UseCase 실행
    const useCase = await createApplyReferralCodeUseCase()
    const result = await useCase.execute({
      userId,
      code: body.code,
    })

    if (result.isErr()) {
      const error = result.getError()
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: 400 }
      )
    }

    const { discountAmount, expiresAt } = result.getValue()

    const response: ApplyReferralCodeResponse = {
      success: true,
      discountAmount,
      expiresAt: expiresAt.toISOString(),
      message: `${discountAmount.toLocaleString()}원 할인이 적용되었습니다! 24시간 내에 사용해주세요.`,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('레퍼럴 코드 적용 오류:', error)
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}
