import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import {
  PaymentConfirmRequest,
  PaymentConfirmResponse,
  TossPaymentResponse,
} from '@/types/payment'
import { createCompleteReferralUseCase, createReferralRepository } from '@/infrastructure/referral'
import { createGrantPointsUseCase } from '@/infrastructure/points'
import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { TransactionTypeValue } from '@/domain/points'

// ============================================================================
// Types
// ============================================================================

interface TossErrorResponse {
  code: string
  message: string
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * 사용자 ID 조회
 * Supabase Auth (Google, Kakao) → NextAuth (Naver) 순서로 체크
 */
async function getUserId(
  cookieStore: Awaited<ReturnType<typeof cookies>>
): Promise<string | null> {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )

  // 1. Supabase Auth 체크 (Google, Kakao)
  const {
    data: { user: supabaseUser },
  } = await supabase.auth.getUser()

  if (supabaseUser) {
    return supabaseUser.id
  }

  // 2. NextAuth 세션 체크 (Naver)
  const session = await getServerSession(authOptions)
  return session?.user?.id || null
}

/**
 * Service Role Client 생성 (RLS 우회용)
 */
function createAdminClient(): ReturnType<typeof createServerClient> {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll() {
          return []
        },
        setAll() {},
      },
    }
  )
}

/**
 * 토스 에러 코드를 사용자 친화적 메시지로 변환
 */
function getTossErrorMessage(errorCode: string, defaultMessage: string): string {
  const errorMessages: Record<string, string> = {
    PAY_PROCESS_CANCELED: '결제가 취소되었습니다.',
    PAY_PROCESS_ABORTED: '결제 진행 중 오류가 발생했습니다. 다시 시도해주세요.',
    REJECT_CARD_COMPANY: '카드사에서 결제를 거절했습니다. 다른 결제수단을 이용해주세요.',
    NOT_FOUND_PAYMENT_SESSION: '결제 시간이 만료되었습니다. 다시 시도해주세요.',
    INVALID_CARD_NUMBER: '카드 번호가 올바르지 않습니다.',
    INVALID_CARD_EXPIRATION: '카드 유효기간이 올바르지 않습니다.',
    EXCEED_MAX_AMOUNT: '결제 한도를 초과했습니다.',
    INVALID_STOPPED_CARD: '정지된 카드입니다.',
    DUPLICATED_ORDER_ID: '이미 처리된 주문입니다.',
  }

  return errorMessages[errorCode] || defaultMessage
}

/**
 * 토스 결제 승인 API 호출
 */
async function confirmPaymentWithToss(
  orderId: string,
  paymentKey: string,
  amount: number
): Promise<{ success: true; data: TossPaymentResponse } | { success: false; error: TossErrorResponse }> {
  const tossSecretKey = process.env.TOSS_SECRET_KEY
  if (!tossSecretKey) {
    throw new Error('TOSS_SECRET_KEY is not configured')
  }

  const response = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(tossSecretKey + ':').toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ orderId, paymentKey, amount }),
  })

  if (!response.ok) {
    const errorData: TossErrorResponse = await response.json()
    return { success: false, error: errorData }
  }

  const data: TossPaymentResponse = await response.json()
  return { success: true, data }
}

// ============================================================================
// API Route Handler
// ============================================================================

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()

    // 1. 사용자 인증
    const userId = await getUserId(cookieStore)

    if (!userId) {
      return NextResponse.json(
        { success: false, error: '로그인이 필요합니다.' },
        { status: 401 }
      )
    }

    // 2. 요청 본문 파싱 및 검증
    const body: PaymentConfirmRequest = await request.json()
    const { orderId, paymentKey, amount } = body

    if (!orderId || !paymentKey || !amount) {
      return NextResponse.json(
        { success: false, error: '필수 정보가 누락되었습니다.' },
        { status: 400 }
      )
    }

    // 3. 주문 정보 조회
    const supabaseAdmin = createAdminClient()

    const { data: payment, error: paymentError } = await supabaseAdmin
      .from('payments')
      .select('*')
      .eq('order_id', orderId)
      .eq('user_id', userId)
      .single()

    if (paymentError || !payment) {
      return NextResponse.json(
        { success: false, error: '결제 정보를 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // 4. 금액 검증
    if (payment.amount !== amount) {
      console.warn(
        `[PaymentConfirm] Amount mismatch: expected=${payment.amount}, received=${amount}`
      )
      return NextResponse.json(
        { success: false, error: '결제 금액이 일치하지 않습니다.' },
        { status: 400 }
      )
    }

    // 5. 중복 승인 체크
    if (payment.status === 'completed') {
      return NextResponse.json(
        { success: false, error: '이미 완료된 결제입니다.' },
        { status: 400 }
      )
    }

    // 6. 토스페이먼츠 결제 승인 요청
    let tossResult: Awaited<ReturnType<typeof confirmPaymentWithToss>>

    try {
      tossResult = await confirmPaymentWithToss(orderId, paymentKey, amount)
    } catch (error) {
      console.error('[PaymentConfirm] Toss API configuration error:', error)
      return NextResponse.json(
        { success: false, error: '결제 시스템 설정 오류입니다.' },
        { status: 500 }
      )
    }

    // 7. 토스 API 실패 처리
    if (!tossResult.success) {
      const { error: tossError } = tossResult
      console.error('[PaymentConfirm] Toss payment failed:', tossError)

      // ALREADY_PROCESSED_PAYMENT 특수 케이스: DB 상태 확인
      if (tossError.code === 'ALREADY_PROCESSED_PAYMENT') {
        const { data: existingPayment } = await supabaseAdmin
          .from('payments')
          .select('*')
          .eq('order_id', orderId)
          .single()

        if (existingPayment?.status === 'completed') {
          console.log(`[PaymentConfirm] Already processed: orderId=${orderId}`)
          return NextResponse.json({
            success: true,
            message: '이미 승인된 결제입니다.',
            data: existingPayment.toss_response,
          })
        }
      }

      // 결제 실패 기록
      await supabaseAdmin
        .from('payments')
        .update({
          status: 'failed',
          payment_key: paymentKey,
          toss_response: tossError,
        })
        .eq('order_id', orderId)

      const userMessage = getTossErrorMessage(tossError.code, tossError.message)

      return NextResponse.json(
        {
          success: false,
          code: tossError.code,
          message: userMessage,
        },
        { status: 400 }
      )
    }

    // 8. 결제 성공 - DB 업데이트
    const { data: tossData } = tossResult

    const { error: updateError } = await supabaseAdmin
      .from('payments')
      .update({
        status: 'completed',
        payment_key: paymentKey,
        toss_response: tossData,
        approved_at: tossData.approvedAt || new Date().toISOString(),
      })
      .eq('order_id', orderId)

    if (updateError) {
      console.error('[PaymentConfirm] Failed to update payment record:', updateError)
      return NextResponse.json(
        { success: false, error: '결제 정보 업데이트에 실패했습니다.' },
        { status: 500 }
      )
    }

    // 9. 레퍼럴 할인 처리 (할인 토큰이 있는 경우)
    if (payment.discount_token_id) {
      try {
        // 포인트 서비스 어댑터
        const pointsService = {
          async grantPoints(input: {
            userId: string
            amount: number
            transactionType: TransactionTypeValue
            referenceType: string
            referenceId: string
            description: string
          }): Promise<Result<{ transactionId: string }, InfrastructureError>> {
            try {
              const useCase = await createGrantPointsUseCase()
              const result = await useCase.execute({
                userId: input.userId,
                amount: input.amount,
                transactionType: input.transactionType,
                referenceType: input.referenceType,
                referenceId: input.referenceId,
                description: input.description,
              })

              if (result.isOk()) {
                return Result.ok({ transactionId: result.getValue().transactionId })
              }
              return Result.err(InfrastructureError.businessError(result.getError().message))
            } catch (e) {
              return Result.err(InfrastructureError.businessError((e as Error).message))
            }
          }
        }

        const completeUseCase = await createCompleteReferralUseCase(pointsService)
        const completeResult = await completeUseCase.execute({
          paymentId: payment.id,
          discountTokenId: payment.discount_token_id,
          discountAmountApplied: payment.referral_discount || 0,
        })

        if (completeResult.isOk()) {
          const { inviterPointsGranted, inviterUserId } = completeResult.getValue()
          if (inviterPointsGranted > 0) {
            console.log(`[PaymentConfirm] Referral completed: inviter=${inviterUserId}, points=${inviterPointsGranted}`)
          }
        } else {
          console.warn('[PaymentConfirm] Referral completion failed:', completeResult.getError().message)
        }
      } catch (e) {
        console.error('[PaymentConfirm] Referral processing error:', e)
        // 레퍼럴 처리 실패해도 결제는 성공 처리
      }
    }

    // 10. 성공 응답
    console.log(`[PaymentConfirm] Payment confirmed: orderId=${orderId}, userId=${userId}`)

    const response: PaymentConfirmResponse = {
      success: true,
      message: '결제가 완료되었습니다.',
      data: tossData,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('[PaymentConfirm] Unexpected error:', error)
    return NextResponse.json(
      { success: false, error: '결제 승인 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
