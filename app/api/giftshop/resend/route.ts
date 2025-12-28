/**
 * 기프티콘 재발송 API
 *
 * POST /api/giftshop/resend
 *
 * Clean Architecture 리팩토링:
 * - UseCase를 통한 비즈니스 로직 처리
 * - API Route는 Presentation Layer로서 요청/응답 변환만 담당
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { authenticateUser, createAdminClient } from '@/infrastructure/auth/authHelpers'
import { GiftshopUseCaseFactory } from '@/infrastructure/giftshop/factories'
import { ExchangeNotFoundError, GiftishowApiError } from '@/domain/giftshop'
import { ValidationError } from '@/domain/errors/DomainError'

// ============================================================================
// Schema
// ============================================================================

const resendSchema = z.object({
  exchange_id: z.string().uuid('유효한 교환 ID가 아닙니다'),
  phone_number: z.string().regex(/^01[0-9]{8,9}$/, '올바른 전화번호 형식이 아닙니다').optional(),
})

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * 도메인 에러를 HTTP 응답으로 변환
 */
function mapErrorToResponse(error: Error): NextResponse {
  if (error instanceof ValidationError) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        field: error.field,
      },
      { status: 400 }
    )
  }

  if (error instanceof ExchangeNotFoundError) {
    return NextResponse.json(
      {
        success: false,
        error: '교환 내역을 찾을 수 없습니다.',
      },
      { status: 404 }
    )
  }

  if (error instanceof GiftishowApiError) {
    return NextResponse.json(
      {
        success: false,
        error: `재발송 실패: ${error.message}`,
      },
      { status: 400 }
    )
  }

  // 기타 에러
  console.error('[GiftiResend] Unexpected domain error:', error)
  return NextResponse.json(
    {
      success: false,
      error: '재발송 처리 중 오류가 발생했습니다.',
    },
    { status: 500 }
  )
}

// ============================================================================
// API Route Handler
// ============================================================================

export async function POST(request: NextRequest) {
  try {
    // 1. 사용자 인증
    const authResult = await authenticateUser()
    if (authResult.isErr()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const { user } = authResult.getValue()

    // 2. 요청 본문 파싱 및 검증
    const body = await request.json()
    const validationResult = resendSchema.safeParse(body)

    if (!validationResult.success) {
      const errors = validationResult.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
      return NextResponse.json({ error: 'Validation failed', details: errors }, { status: 400 })
    }

    const { exchange_id, phone_number } = validationResult.data

    // 3. UseCase 팩토리 생성
    const adminClient = createAdminClient()
    const factory = new GiftshopUseCaseFactory(adminClient)
    const resendUseCase = factory.createResendUseCase()

    // 4. UseCase 실행
    const result = await resendUseCase.execute({
      userId: user.id,
      exchangeId: exchange_id,
      phoneNumber: phone_number,
    })

    // 5. 결과 처리
    if (result.isErr()) {
      return mapErrorToResponse(result.getError())
    }

    const output = result.getValue()

    console.log(`[GiftiResend] Success: exchangeId=${exchange_id}, trId=${output.trId}`)

    return NextResponse.json({
      success: true,
      message: '기프티콘이 재발송되었습니다.',
      trId: output.trId,
    })
  } catch (error) {
    console.error('[GiftiResend] Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
