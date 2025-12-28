/**
 * ConfirmPaymentUseCase
 *
 * 결제 확인 유스케이스
 * - 토스 API 호출하여 결제 확인
 * - 결제 상태를 COMPLETED로 변경
 * - 실패 시 FAILED로 변경
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors'
import { Money } from '@/domain/value-objects'
import {
  Payment,
  OrderId,
  PaymentNotFoundError,
  PaymentAlreadyCompletedError,
  PaymentGatewayError,
} from '@/domain/payment'
import { IPaymentRepository } from '../ports/IPaymentRepository'
import { IPaymentGateway } from '../ports/IPaymentGateway'

/**
 * 결제 확인 입력
 */
export interface ConfirmPaymentInput {
  orderId: string
  paymentKey: string
  amount: number
}

/**
 * 결제 확인 출력
 */
export interface ConfirmPaymentOutput {
  payment: Payment
}

/**
 * 결제 확인 유스케이스
 */
export class ConfirmPaymentUseCase {
  constructor(
    private readonly paymentRepository: IPaymentRepository,
    private readonly paymentGateway: IPaymentGateway
  ) {}

  /**
   * 결제 확인 실행
   */
  async execute(
    input: ConfirmPaymentInput
  ): Promise<
    Result<
      ConfirmPaymentOutput,
      | PaymentNotFoundError
      | PaymentAlreadyCompletedError
      | PaymentGatewayError
      | ValidationError
      | DomainError
    >
  > {
    // 1. OrderId 생성
    const orderIdResult = OrderId.create(input.orderId)
    if (orderIdResult.isErr()) {
      return Result.err(orderIdResult.getError())
    }
    const orderId = orderIdResult.getValue()

    // 2. 결제 조회
    const findResult = await this.paymentRepository.findByOrderId(orderId)
    if (findResult.isErr()) {
      return Result.err(findResult.getError())
    }
    const payment = findResult.getValue()

    // 3. 결제 가능 상태 확인
    if (!payment.canConfirm()) {
      return Result.err(new PaymentAlreadyCompletedError(payment.id.value))
    }

    // 4. 금액 일치 확인
    if (payment.amount.amount !== input.amount) {
      return Result.err(
        ValidationError.invalidField(
          '결제 금액',
          `요청 금액(${input.amount})과 결제 금액(${payment.amount.amount})이 일치하지 않습니다`
        )
      )
    }

    // 5. 토스 API 호출
    const amountResult = Money.create(input.amount)
    if (amountResult.isErr()) {
      return Result.err(amountResult.getError())
    }

    const confirmResult = await this.paymentGateway.confirmPayment({
      paymentKey: input.paymentKey,
      orderId,
      amount: amountResult.getValue(),
    })

    // 6. 토스 API 실패 시 결제 실패 처리
    if (confirmResult.isErr()) {
      const tossResponse = { status: 'ABORTED', message: confirmResult.getError().message }
      payment.markFailed(tossResponse)

      // 실패 상태 저장 (결과와 관계없이 원래 에러 반환)
      const updateResult = await this.paymentRepository.update(payment)
      if (updateResult.isErr()) {
        // 로깅: 결제 실패 상태 저장 실패 (원래 에러는 유지)
        console.error(
          `[ConfirmPaymentUseCase] Failed to save payment failure state: ${updateResult.getError().message}`,
          { orderId: input.orderId, paymentKey: input.paymentKey }
        )
      }

      return Result.err(confirmResult.getError())
    }

    const tossResponse = confirmResult.getValue()

    // 7. 결제 확인 처리
    const confirmPaymentResult = payment.confirm(input.paymentKey, {
      ...tossResponse,
    })

    if (confirmPaymentResult.isErr()) {
      return Result.err(confirmPaymentResult.getError())
    }

    // 8. Repository 업데이트
    const updateResult = await this.paymentRepository.update(payment)
    if (updateResult.isErr()) {
      return Result.err(updateResult.getError())
    }

    // 9. 결과 반환
    return Result.ok({ payment })
  }
}
