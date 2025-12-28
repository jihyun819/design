/**
 * TossPaymentGateway
 *
 * 토스페이먼츠 API를 사용한 Payment Gateway 구현
 */

import { Result } from '@/shared/result'
import { PaymentGatewayError } from '@/domain/payment'
import {
  IPaymentGateway,
  ConfirmPaymentParams,
  CancelPaymentParams,
  TossConfirmResponse,
  TossCancelResponse,
} from '@/application/payment/ports/IPaymentGateway'

/**
 * 토스 API 엔드포인트
 */
const TOSS_API_BASE_URL = 'https://api.tosspayments.com/v1/payments'

/**
 * 토스 API 에러 응답
 */
interface TossErrorResponse {
  code: string
  message: string
}

/**
 * 토스 Payment Gateway 구현
 */
export class TossPaymentGateway implements IPaymentGateway {
  private readonly authHeader: string

  constructor(private readonly secretKey: string) {
    // Basic 인증 헤더 생성
    const encoded = Buffer.from(`${secretKey}:`).toString('base64')
    this.authHeader = `Basic ${encoded}`
  }

  /**
   * 결제 확인 (토스 API 호출)
   */
  async confirmPayment(
    params: ConfirmPaymentParams
  ): Promise<Result<TossConfirmResponse, PaymentGatewayError>> {
    try {
      const response = await fetch(`${TOSS_API_BASE_URL}/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: this.authHeader,
        },
        body: JSON.stringify({
          paymentKey: params.paymentKey,
          orderId: params.orderId.value,
          amount: params.amount.amount,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        const errorData = data as TossErrorResponse
        return Result.err(
          new PaymentGatewayError(errorData.message, errorData.code)
        )
      }

      return Result.ok(data as TossConfirmResponse)
    } catch (error) {
      return Result.err(
        PaymentGatewayError.fromError(
          error instanceof Error ? error : new Error(String(error)),
          '결제 확인 API 호출 실패'
        )
      )
    }
  }

  /**
   * 결제 취소 (환불)
   */
  async cancelPayment(
    params: CancelPaymentParams
  ): Promise<Result<TossCancelResponse, PaymentGatewayError>> {
    try {
      const body: Record<string, unknown> = {
        cancelReason: params.cancelReason,
      }

      if (params.cancelAmount) {
        body.cancelAmount = params.cancelAmount.amount
      }

      const response = await fetch(
        `${TOSS_API_BASE_URL}/${params.paymentKey}/cancel`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: this.authHeader,
          },
          body: JSON.stringify(body),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        const errorData = data as TossErrorResponse
        return Result.err(
          new PaymentGatewayError(errorData.message, errorData.code)
        )
      }

      return Result.ok(data as TossCancelResponse)
    } catch (error) {
      return Result.err(
        PaymentGatewayError.fromError(
          error instanceof Error ? error : new Error(String(error)),
          '결제 취소 API 호출 실패'
        )
      )
    }
  }
}
