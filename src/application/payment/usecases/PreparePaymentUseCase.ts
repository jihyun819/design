/**
 * PreparePaymentUseCase
 *
 * 결제 준비 유스케이스
 * - 새 결제 생성 (PENDING 상태)
 * - OrderId 자동 생성
 * - Repository에 저장
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors'
import { Guard } from '@/shared/guard'
import { UserId, Money } from '@/domain/value-objects'
import { Payment, OrderId } from '@/domain/payment'
import { IPaymentRepository } from '../ports/IPaymentRepository'

/**
 * 결제 준비 입력
 */
export interface PreparePaymentInput {
  userId: UserId
  categoryId: string
  amount: number
  orderName: string
}

/**
 * 결제 준비 출력
 */
export interface PreparePaymentOutput {
  payment: Payment
  paymentId: string
  orderId: string
  amount: number
  orderName: string
}

/**
 * 결제 준비 유스케이스
 */
export class PreparePaymentUseCase {
  constructor(private readonly paymentRepository: IPaymentRepository) {}

  /**
   * 결제 준비 실행
   */
  async execute(
    input: PreparePaymentInput
  ): Promise<Result<PreparePaymentOutput, ValidationError | DomainError>> {
    // 1. 입력 검증
    const validationResult = this.validateInput(input)
    if (validationResult.isErr()) {
      return Result.err(validationResult.getError())
    }

    // 2. Money 생성
    const moneyResult = Money.create(input.amount)
    if (moneyResult.isErr()) {
      return Result.err(moneyResult.getError())
    }
    const amount = moneyResult.getValue()

    // 3. OrderId 생성
    const orderId = OrderId.generate()

    // 4. Payment 엔티티 생성
    const paymentResult = Payment.create({
      userId: input.userId,
      orderId,
      amount,
      categoryId: input.categoryId,
    })

    if (paymentResult.isErr()) {
      return Result.err(paymentResult.getError())
    }
    const payment = paymentResult.getValue()

    // 5. Repository에 저장
    const saveResult = await this.paymentRepository.save(payment)
    if (saveResult.isErr()) {
      return Result.err(saveResult.getError())
    }

    // 6. 결과 반환
    return Result.ok({
      payment,
      paymentId: payment.id.value,
      orderId: orderId.value,
      amount: input.amount,
      orderName: input.orderName,
    })
  }

  /**
   * 입력 검증
   */
  private validateInput(input: PreparePaymentInput): Result<void, ValidationError> {
    // categoryId 검증
    const categoryGuard = Guard.againstEmpty(input.categoryId, '카테고리 ID')
    if (categoryGuard.isErr()) {
      return Result.err(categoryGuard.getError())
    }

    // amount 검증
    const amountGuard = Guard.isPositive(input.amount, '결제 금액')
    if (amountGuard.isErr()) {
      return Result.err(amountGuard.getError())
    }

    return Result.ok(undefined)
  }
}
