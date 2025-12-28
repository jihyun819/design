/**
 * DeductPointsUseCase
 *
 * 포인트 차감 유스케이스
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors/DomainError'
import { Guard } from '@/shared/guard'
import { UserId } from '@/domain/value-objects'
import {
  PointTransaction,
  PointAmount,
  TransactionType,
  TransactionTypeValue,
  InsufficientPointsError,
  DuplicateTransactionError,
} from '@/domain/points'
import { IPointTransactionRepository } from '../ports/IPointTransactionRepository'

/**
 * 포인트 차감 입력
 */
export interface DeductPointsInput {
  userId: string
  amount: number // 양수로 입력 (내부에서 음수로 변환)
  transactionType: TransactionTypeValue
  referenceType?: string
  referenceId?: string
  description: string
  metadata?: Record<string, unknown>
}

/**
 * 포인트 차감 출력
 */
export interface DeductPointsOutput {
  transactionId: string
  userId: string
  amount: number // 음수
  newBalance: number
  description: string
}

/**
 * 포인트 차감 유스케이스
 */
export class DeductPointsUseCase {
  constructor(private readonly repository: IPointTransactionRepository) {}

  /**
   * 포인트 차감 실행
   */
  async execute(
    input: DeductPointsInput
  ): Promise<
    Result<
      DeductPointsOutput,
      ValidationError | InsufficientPointsError | DuplicateTransactionError | DomainError
    >
  > {
    // 1. 입력 검증
    const validationResult = this.validateInput(input)
    if (validationResult.isErr()) {
      return Result.err(validationResult.getError())
    }
    const { userId, transactionType } = validationResult.getValue()

    // 2. 중복 체크 (referenceId가 있는 경우)
    if (input.referenceType && input.referenceId) {
      const existsResult = await this.repository.existsByReference(
        input.referenceType,
        input.referenceId
      )
      if (existsResult.isErr()) {
        return Result.err(existsResult.getError())
      }
      if (existsResult.getValue()) {
        return Result.err(new DuplicateTransactionError(input.referenceType, input.referenceId))
      }
    }

    // 3. 현재 잔액 조회
    const balanceResult = await this.repository.getCurrentBalance(userId)
    if (balanceResult.isErr()) {
      return Result.err(balanceResult.getError())
    }
    const currentBalance = balanceResult.getValue()

    // 4. 잔액 부족 체크
    if (currentBalance < input.amount) {
      return Result.err(new InsufficientPointsError(currentBalance, input.amount))
    }

    // 5. 새 잔액 계산 (음수로 차감)
    const deductAmount = -input.amount
    const newBalance = currentBalance + deductAmount

    // 6. 트랜잭션 생성
    const transactionResult = PointTransaction.create({
      userId,
      amount: PointAmount.fromTrustedSource(deductAmount),
      balanceAfter: PointAmount.fromTrustedSource(newBalance),
      transactionType,
      referenceType: input.referenceType,
      referenceId: input.referenceId,
      description: input.description,
      metadata: input.metadata,
    })

    if (transactionResult.isErr()) {
      return Result.err(transactionResult.getError())
    }
    const transaction = transactionResult.getValue()

    // 7. 잔액 업데이트 및 트랜잭션 저장 (원자적)
    const saveResult = await this.repository.updateBalanceWithTransaction(
      userId,
      newBalance,
      transaction
    )
    if (saveResult.isErr()) {
      return Result.err(saveResult.getError())
    }

    // 8. 결과 반환
    return Result.ok({
      transactionId: transaction.id.value,
      userId: input.userId,
      amount: deductAmount,
      newBalance,
      description: input.description,
    })
  }

  /**
   * 입력 검증
   */
  private validateInput(input: DeductPointsInput): Result<
    {
      userId: UserId
      transactionType: TransactionType
    },
    ValidationError
  > {
    // UserId 생성
    const userIdResult = UserId.create(input.userId)
    if (userIdResult.isErr()) {
      return Result.err(userIdResult.getError())
    }

    // Amount 검증 (양수)
    if (input.amount <= 0) {
      return Result.err(ValidationError.invalidField('차감 금액', '양수여야 합니다'))
    }

    if (!Number.isInteger(input.amount)) {
      return Result.err(ValidationError.invalidField('차감 금액', '정수만 허용됩니다'))
    }

    // TransactionType 생성
    const typeResult = TransactionType.create(input.transactionType)
    if (typeResult.isErr()) {
      return Result.err(typeResult.getError())
    }

    // 설명 검증
    const descGuard = Guard.againstEmpty(input.description, '설명')
    if (descGuard.isErr()) {
      return Result.err(descGuard.getError())
    }

    return Result.ok({
      userId: userIdResult.getValue(),
      transactionType: typeResult.getValue(),
    })
  }
}
