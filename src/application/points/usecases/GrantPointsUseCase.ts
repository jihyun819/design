/**
 * GrantPointsUseCase
 *
 * 포인트 적립 유스케이스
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
  PointPolicyViolationError,
  DuplicateTransactionError,
} from '@/domain/points'
import { IPointTransactionRepository } from '../ports/IPointTransactionRepository'
import { IPointPolicyService } from '../ports/IPointPolicyService'

/**
 * 포인트 적립 입력
 */
export interface GrantPointsInput {
  userId: string
  amount: number
  transactionType: TransactionTypeValue
  referenceType?: string
  referenceId?: string
  description: string
  metadata?: Record<string, unknown>
  skipDuplicateCheck?: boolean
}

/**
 * 포인트 적립 출력
 */
export interface GrantPointsOutput {
  transactionId: string
  userId: string
  amount: number
  newBalance: number
  description: string
}

/**
 * 포인트 적립 유스케이스
 */
export class GrantPointsUseCase {
  constructor(
    private readonly repository: IPointTransactionRepository,
    private readonly policyService: IPointPolicyService
  ) {}

  /**
   * 포인트 적립 실행
   */
  async execute(
    input: GrantPointsInput
  ): Promise<
    Result<
      GrantPointsOutput,
      ValidationError | PointPolicyViolationError | DuplicateTransactionError | DomainError
    >
  > {
    // 1. 입력 검증
    const validationResult = this.validateInput(input)
    if (validationResult.isErr()) {
      return Result.err(validationResult.getError())
    }
    const { userId, amount, transactionType } = validationResult.getValue()

    // 2. 중복 체크 (referenceId가 있는 경우)
    if (!input.skipDuplicateCheck && input.referenceType && input.referenceId) {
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

    // 3. 일일/월간 한도 체크
    const limitCheckResult = await this.checkLimits(input.userId, input.amount)
    if (limitCheckResult.isErr()) {
      return Result.err(limitCheckResult.getError())
    }

    // 4. 현재 잔액 조회
    const balanceResult = await this.repository.getCurrentBalance(userId)
    if (balanceResult.isErr()) {
      return Result.err(balanceResult.getError())
    }
    const currentBalance = balanceResult.getValue()
    const newBalance = currentBalance + input.amount

    // 5. 트랜잭션 생성
    const transactionResult = PointTransaction.create({
      userId,
      amount,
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

    // 6. 잔액 업데이트 및 트랜잭션 저장 (원자적)
    const saveResult = await this.repository.updateBalanceWithTransaction(
      userId,
      newBalance,
      transaction
    )
    if (saveResult.isErr()) {
      return Result.err(saveResult.getError())
    }

    // 7. 결과 반환
    return Result.ok({
      transactionId: transaction.id.value,
      userId: input.userId,
      amount: input.amount,
      newBalance,
      description: input.description,
    })
  }

  /**
   * 입력 검증 및 Value Objects 생성
   */
  private validateInput(input: GrantPointsInput): Result<
    {
      userId: UserId
      amount: PointAmount
      transactionType: TransactionType
    },
    ValidationError
  > {
    // UserId 생성
    const userIdResult = UserId.create(input.userId)
    if (userIdResult.isErr()) {
      return Result.err(userIdResult.getError())
    }

    // Amount 생성 (양수만)
    const amountResult = PointAmount.createPositive(input.amount)
    if (amountResult.isErr()) {
      return Result.err(amountResult.getError())
    }

    // TransactionType 생성
    const typeResult = TransactionType.create(input.transactionType)
    if (typeResult.isErr()) {
      return Result.err(typeResult.getError())
    }

    // 적립 유형인지 확인
    const transactionType = typeResult.getValue()
    if (transactionType.isDebit()) {
      return Result.err(
        ValidationError.invalidField('트랜잭션 유형', '적립에는 적립 유형만 사용할 수 있습니다')
      )
    }

    // 설명 검증
    const descGuard = Guard.againstEmpty(input.description, '설명')
    if (descGuard.isErr()) {
      return Result.err(descGuard.getError())
    }

    return Result.ok({
      userId: userIdResult.getValue(),
      amount: amountResult.getValue(),
      transactionType,
    })
  }

  /**
   * 일일/월간 한도 체크
   */
  private async checkLimits(
    userId: string,
    amount: number
  ): Promise<Result<void, PointPolicyViolationError | DomainError>> {
    // 일일 한도 체크
    const dailyCheck = await this.policyService.checkDailyLimit(userId, amount)
    if (dailyCheck.isErr()) {
      return Result.err(dailyCheck.getError())
    }
    if (!dailyCheck.getValue().allowed) {
      return Result.err(PointPolicyViolationError.dailyLimitExceeded(dailyCheck.getValue().remaining))
    }

    // 월간 한도 체크
    const monthlyCheck = await this.policyService.checkMonthlyLimit(userId, amount)
    if (monthlyCheck.isErr()) {
      return Result.err(monthlyCheck.getError())
    }
    if (!monthlyCheck.getValue().allowed) {
      return Result.err(
        PointPolicyViolationError.monthlyLimitExceeded(monthlyCheck.getValue().remaining)
      )
    }

    return Result.ok(undefined)
  }
}
