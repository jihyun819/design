/**
 * 기프티콘 교환 API
 *
 * POST /api/points/exchange
 *
 * Clean Architecture 리팩토링:
 * - UseCase를 통한 비즈니스 로직 처리
 * - API Route는 Presentation Layer로서 요청/응답 변환만 담당
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { authenticateUser, createAdminClient } from '@/infrastructure/auth/authHelpers'
import { GiftshopUseCaseFactory } from '@/infrastructure/giftshop/factories'
import {
  SecurityBlockedError,
  InsufficientPointsError,
  GiftishowApiError,
} from '@/domain/giftshop'
import { ValidationError } from '@/domain/errors/DomainError'

// ============================================================================
// Schema
// ============================================================================

const exchangeSchema = z.object({
  goods_code: z.string().min(1, '상품 코드는 필수입니다'),
  goods_name: z.string().min(1, '상품명은 필수입니다'),
  point_cost: z.number().int().positive('포인트는 양수여야 합니다'),
  phone_number: z.string().regex(/^01[0-9]{8,9}$/, '올바른 전화번호 형식이 아닙니다'),
  goods_img_b: z.string().url().optional(), // 상품 이미지 URL (교환 시점 스냅샷)
  goods_com_name: z.string().optional(), // 브랜드명 (교환 시점 스냅샷)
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

  if (error instanceof SecurityBlockedError) {
    return NextResponse.json(
      {
        success: false,
        error: '보안 정책 위반으로 교환이 차단되었습니다.',
        security_reason: error.message,
      },
      { status: 403 }
    )
  }

  if (error instanceof InsufficientPointsError) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 400 }
    )
  }

  if (error instanceof GiftishowApiError) {
    return NextResponse.json(
      {
        success: false,
        error: `교환 실패: ${error.message}`,
      },
      { status: 400 }
    )
  }

  // 기타 에러
  console.error('[GiftiExchange] Unexpected domain error:', error)
  return NextResponse.json(
    {
      success: false,
      error: '교환 처리 중 오류가 발생했습니다.',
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
    const { user, supabase } = authResult.getValue()

    // 2. 요청 본문 파싱 및 검증
    const body = await request.json()
    const validationResult = exchangeSchema.safeParse(body)

    if (!validationResult.success) {
      const errors = validationResult.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
      return NextResponse.json({ error: 'Validation failed', details: errors }, { status: 400 })
    }

    const { goods_code, goods_name, point_cost, phone_number, goods_img_b, goods_com_name } =
      validationResult.data

    // 3. UseCase 팩토리 생성 (Admin 클라이언트 사용)
    const adminClient = createAdminClient()
    const factory = new GiftshopUseCaseFactory(adminClient)
    const exchangeUseCase = factory.createExchangeUseCase()

    // 4. UseCase 실행
    const result = await exchangeUseCase.execute({
      userId: user.id,
      goodsCode: goods_code,
      goodsName: goods_name,
      pointCost: point_cost,
      phoneNumber: phone_number,
      goodsImgB: goods_img_b,
      goodsComName: goods_com_name,
    })

    // 5. 결과 처리
    if (result.isErr()) {
      return mapErrorToResponse(result.getError())
    }

    const output = result.getValue()

    console.log(`[GiftiExchange] Success: exchangeId=${output.exchangeId}, userId=${user.id}`)

    return NextResponse.json({
      success: true,
      new_balance: output.newBalance,
      exchange: {
        id: output.exchangeId,
        status: output.status,
        giftishowResponse: output.giftishowResponse,
      },
    })
  } catch (error) {
    console.error('[GiftiExchange] Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
