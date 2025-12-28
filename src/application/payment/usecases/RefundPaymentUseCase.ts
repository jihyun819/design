/**
 * RefundPaymentUseCase
 *
 * 환불 유스케이스
 * - 완료된 결제를 환불 처리
 * - 토스 API 호출하여 결제 취소
 * - 결제 상태를 CANCELLED로 변경
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors'
import { Guard } from '@/shared/guard'
import { Money } from '@/domain/value-objects'
import {
  Payment,
  PaymentId,
  PaymentNotFoundError,
  PaymentNotRefundableError,
  PaymentGatewayError,
} from '@/domain/payment'
import { IPaymentRepository } from '../ports/IPaymentRepository'
import { IPaymentGateway } from '../ports/IPaymentGateway'

/**
 * 환불 입력
 */
export interface RefundPaymentInput {
  paymentId: string
  reason: string
  amount?: number // 부분 환불 금액 (없으면 전액 환불)
}

/**
 * 환불 출력
 */
export interface RefundPaymentOutput {
  payment: Payment
  refundAmount: Money
  refundedAt: Date
}

/**
 * 환불 유스케이스
 */
export class RefundPaymentUseCase {
  constructor(
    private readonly paymentRepository: IPaymentRepository,
    private readonly paymentGateway: IPaymentGateway
  ) {}

  /**
   * 환불 실행
   */
  async execute(
    input: RefundPaymentInput
  ): Promise<
    Result<
      RefundPaymentOutput,
      | PaymentNotFoundError
      | PaymentNotRefundableError
      | PaymentGatewayError
      | ValidationError
      | DomainError
    >
  > {
    // 1. 입력 검증
    const validationResult = this.validateInput(input)
    if (validationResult.isErr()) {
      return Result.err(validationResult.getError())
    }

    // 2. PaymentId 생성
    const paymentIdResult = PaymentId.create(input.paymentId)
    if (paymentIdResult.isErr()) {
      return Result.err(paymentIdResult.getError())
    }
    const paymentId = paymentIdResult.getValue()

    // 3. 결제 조회
    const findResult = await this.paymentRepository.findById(paymentId)
    if (findResult.isErr()) {
      return Result.err(findResult.getError())
    }
    const payment = findResult.getValue()

    // 4. 환불 가능 상태 확인
    if (!payment.canRefund()) {
      return Result.err(
        new PaymentNotRefundableError(
          payment.id.value,
          `현재 상태: ${payment.status.value}`
        )
      )
    }

    // 5. 환불 금액 결정
    const refundableAmount = payment.getRefundableAmount()
    let cancelAmount: Money | undefined

    if (input.amount !== undefined) {
      // 부분 환불
      if (input.amount > refundableAmount.amount) {
        return Result.err(
          ValidationError.invalidField(
            '환불 금액',
            `환불 가능 금액(${refundableAmount.amount})을 초과할 수 없습니다`
          )
        )
      }
      const amountResult = Money.create(input.amount)
      if (amountResult.isErr()) {
        return Result.err(amountResult.getError())
      }
      cancelAmount = amountResult.getValue()
    }

    // 6. paymentKey 확인
    const paymentKey = payment.paymentKey
    if (!paymentKey) {
      return Result.err(
        new PaymentNotRefundableError(payment.id.value, 'paymentKey가 없습니다')
      )
    }

    // 7. 토스 API 호출
    const cancelResult = await this.paymentGateway.cancelPayment({
      paymentKey,
      cancelReason: input.reason,
      cancelAmount,
    })

    if (cancelResult.isErr()) {
      return Result.err(cancelResult.getError())
    }

    const tossResponse = cancelResult.getValue()

    // 8. 환불 처리
    const refundResult = payment.refund()
    if (refundResult.isErr()) {
      return Result.err(refundResult.getError())
    }

    // 9. Repository 업데이트
    const updateResult = await this.paymentRepository.update(payment)
    if (updateResult.isErr()) {
      return Result.err(updateResult.getError())
    }

    // 10. 결과 반환
    const refundAmount = cancelAmount ?? refundableAmount

    return Result.ok({
      payment,
      refundAmount,
      refundedAt: new Date(tossResponse.canceledAt),
    })
  }

  /**
   * 입력 검증
   */
  private validateInput(input: RefundPaymentInput): Result<void, ValidationError> {
    // reason 검증
    const reasonGuard = Guard.againstEmpty(input.reason, '환불 사유')
    if (reasonGuard.isErr()) {
      return Result.err(reasonGuard.getError())
    }

    // amount 검증 (있는 경우)
    if (input.amount !== undefined) {
      const amountGuard = Guard.isPositive(input.amount, '환불 금액')
      if (amountGuard.isErr()) {
        return Result.err(amountGuard.getError())
      }
    }

    return Result.ok(undefined)
  }
}
