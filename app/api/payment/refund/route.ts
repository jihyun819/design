import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { checkAdminAuth } from '@/lib/admin'

/**
 * 토스페이먼츠 부분환불 API
 *
 * 사용 시나리오:
 * 1. 외부 리뷰 승인 시 페이백 지급 (부분환불)
 * 2. 관리자가 수동으로 환불 처리
 *
 * 토스페이먼츠 API: POST /v1/payments/{paymentKey}/cancel
 * https://docs.tosspayments.com/reference#결제-취소
 */

interface RefundRequest {
  payment_id: string
  cancel_amount: number
  cancel_reason: string
  refund_receive_account?: {
    bank: string
    account_number: string
    holder_name: string
  }
}

interface TossCancelResponse {
  paymentKey: string
  orderId: string
  status: string
  cancels: Array<{
    cancelAmount: number
    cancelReason: string
    canceledAt: string
    transactionKey: string
  }>
  balanceAmount: number
  totalAmount: number
}

export async function POST(request: NextRequest) {
  try {
    // 관리자 인증 체크
    const { isAdmin, error: authError } = await checkAdminAuth()
    if (!isAdmin) {
      return NextResponse.json(
        { error: authError || 'Unauthorized' },
        { status: authError === 'Unauthorized' ? 401 : 403 }
      )
    }

    const cookieStore = await cookies()

    // Service role client (RLS 우회)
    const supabaseAdmin = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll() {},
        },
      }
    )

    const body: RefundRequest = await request.json()
    const { payment_id, cancel_amount, cancel_reason, refund_receive_account } = body

    // 입력 검증
    if (!payment_id || !cancel_amount || !cancel_reason) {
      return NextResponse.json(
        { error: 'Missing required fields: payment_id, cancel_amount, cancel_reason' },
        { status: 400 }
      )
    }

    if (cancel_amount <= 0) {
      return NextResponse.json(
        { error: 'cancel_amount must be greater than 0' },
        { status: 400 }
      )
    }

    // 결제 정보 조회
    const { data: payment, error: paymentError } = await supabaseAdmin
      .from('payments')
      .select('*')
      .eq('id', payment_id)
      .single()

    if (paymentError || !payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    // 결제 완료 상태 확인
    if (payment.status !== 'completed') {
      return NextResponse.json(
        { error: `Cannot refund payment with status: ${payment.status}` },
        { status: 400 }
      )
    }

    // paymentKey 확인
    if (!payment.payment_key) {
      return NextResponse.json(
        { error: 'Payment key not found. Cannot process refund.' },
        { status: 400 }
      )
    }

    // 환불 가능 금액 확인 (toss_response에서 balanceAmount 확인)
    const tossResponse = payment.toss_response as TossCancelResponse | null
    const balanceAmount = tossResponse?.balanceAmount ?? payment.amount

    if (cancel_amount > balanceAmount) {
      return NextResponse.json(
        {
          error: `Cancel amount (${cancel_amount}) exceeds balance amount (${balanceAmount})`,
          balance_amount: balanceAmount
        },
        { status: 400 }
      )
    }

    // 토스페이먼츠 환불 API 호출
    const tossSecretKey = process.env.TOSS_SECRET_KEY
    if (!tossSecretKey) {
      console.error('TOSS_SECRET_KEY is not set')
      return NextResponse.json(
        { error: 'Payment gateway configuration error' },
        { status: 500 }
      )
    }

    const cancelBody: Record<string, unknown> = {
      cancelReason: cancel_reason,
      cancelAmount: cancel_amount,
    }

    // 가상계좌 환불의 경우 환불 계좌 정보 필요
    if (refund_receive_account) {
      cancelBody.refundReceiveAccount = {
        bank: refund_receive_account.bank,
        accountNumber: refund_receive_account.account_number,
        holderName: refund_receive_account.holder_name,
      }
    }

    const tossRefundResponse = await fetch(
      `https://api.tosspayments.com/v1/payments/${payment.payment_key}/cancel`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(tossSecretKey + ':').toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cancelBody),
      }
    )

    if (!tossRefundResponse.ok) {
      const errorData = await tossRefundResponse.json()
      console.error('Toss refund failed:', errorData)

      // 사용자 친화적 에러 메시지
      let userMessage = errorData.message || 'Refund failed'
      if (errorData.code === 'ALREADY_CANCELED_PAYMENT') {
        userMessage = '이미 전액 환불된 결제입니다.'
      } else if (errorData.code === 'EXCEED_CANCEL_AMOUNT') {
        userMessage = '환불 요청 금액이 환불 가능 금액을 초과합니다.'
      } else if (errorData.code === 'NOT_CANCELABLE_PAYMENT') {
        userMessage = '환불할 수 없는 결제입니다.'
      } else if (errorData.code === 'FORBIDDEN_REQUEST') {
        userMessage = '환불 권한이 없습니다.'
      }

      return NextResponse.json(
        {
          success: false,
          code: errorData.code,
          message: userMessage,
        },
        { status: 400 }
      )
    }

    const cancelResult: TossCancelResponse = await tossRefundResponse.json()

    // payments 테이블 업데이트 (toss_response 갱신)
    const newStatus = cancelResult.balanceAmount === 0 ? 'cancelled' : 'completed'

    const { error: updateError } = await supabaseAdmin
      .from('payments')
      .update({
        status: newStatus,
        toss_response: cancelResult,
      })
      .eq('id', payment_id)

    if (updateError) {
      console.error('Failed to update payment record:', updateError)
      // 환불은 성공했으므로 에러는 로깅만 하고 성공 응답
    }

    return NextResponse.json({
      success: true,
      message: 'Refund processed successfully',
      data: {
        payment_id,
        cancel_amount,
        balance_amount: cancelResult.balanceAmount,
        total_amount: cancelResult.totalAmount,
        status: newStatus,
        canceled_at: cancelResult.cancels?.[cancelResult.cancels.length - 1]?.canceledAt,
      },
    })
  } catch (error) {
    console.error('Refund error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}