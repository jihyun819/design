/**
 * GetBalanceUseCase
 *
 * 포인트 잔액 조회 유스케이스
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors/DomainError'
import { UserId } from '@/domain/value-objects'
import { IPointTransactionRepository } from '../ports/IPointTransactionRepository'

/**
 * 잔액 조회 입력
 */
export interface GetBalanceInput {
  userId: string
}

/**
 * 잔액 조회 출력
 */
export interface GetBalanceOutput {
  userId: string
  balance: number
  formattedBalance: string
}

/**
 * 포인트 잔액 조회 유스케이스
 */
export class GetBalanceUseCase {
  constructor(private readonly repository: IPointTransactionRepository) {}

  /**
   * 잔액 조회 실행
   */
  async execute(
    input: GetBalanceInput
  ): Promise<Result<GetBalanceOutput, ValidationError | DomainError>> {
    // 1. UserId 생성
    const userIdResult = UserId.create(input.userId)
    if (userIdResult.isErr()) {
      return Result.err(userIdResult.getError())
    }
    const userId = userIdResult.getValue()

    // 2. 잔액 조회
    const balanceResult = await this.repository.getCurrentBalance(userId)
    if (balanceResult.isErr()) {
      return Result.err(balanceResult.getError())
    }

    const balance = balanceResult.getValue()

    // 3. 결과 반환
    return Result.ok({
      userId: input.userId,
      balance,
      formattedBalance: `${balance.toLocaleString()}P`,
    })
  }
}
