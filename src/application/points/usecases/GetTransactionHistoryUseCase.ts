/**
 * GetTransactionHistoryUseCase
 *
 * 포인트 트랜잭션 내역 조회 유스케이스
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors/DomainError'
import { UserId } from '@/domain/value-objects'
import { PointTransaction } from '@/domain/points'
import { IPointTransactionRepository, TransactionFilterOptions } from '../ports/IPointTransactionRepository'

/**
 * 내역 조회 입력
 */
export interface GetTransactionHistoryInput {
  userId: string
  limit?: number
  offset?: number
  transactionType?: string
  startDate?: Date
  endDate?: Date
}

/**
 * 트랜잭션 DTO
 */
export interface TransactionDTO {
  id: string
  amount: number
  formattedAmount: string
  balanceAfter: number
  transactionType: string
  transactionTypeLabel: string
  referenceType: string | null
  referenceId: string | null
  description: string
  createdAt: string
}

/**
 * 내역 조회 출력
 */
export interface GetTransactionHistoryOutput {
  transactions: TransactionDTO[]
  total: number
  hasMore: boolean
}

/**
 * 포인트 트랜잭션 내역 조회 유스케이스
 */
export class GetTransactionHistoryUseCase {
  private static readonly DEFAULT_LIMIT = 20
  private static readonly MAX_LIMIT = 100

  constructor(private readonly repository: IPointTransactionRepository) {}

  /**
   * 내역 조회 실행
   */
  async execute(
    input: GetTransactionHistoryInput
  ): Promise<Result<GetTransactionHistoryOutput, ValidationError | DomainError>> {
    // 1. UserId 생성
    const userIdResult = UserId.create(input.userId)
    if (userIdResult.isErr()) {
      return Result.err(userIdResult.getError())
    }
    const userId = userIdResult.getValue()

    // 2. 페이지네이션 옵션
    const limit = Math.min(
      input.limit ?? GetTransactionHistoryUseCase.DEFAULT_LIMIT,
      GetTransactionHistoryUseCase.MAX_LIMIT
    )
    const offset = input.offset ?? 0

    // 3. 필터 옵션
    const filters: TransactionFilterOptions = {}
    if (input.transactionType) {
      filters.transactionType = input.transactionType
    }
    if (input.startDate) {
      filters.startDate = input.startDate
    }
    if (input.endDate) {
      filters.endDate = input.endDate
    }

    // 4. 트랜잭션 목록 조회
    const transactionsResult = await this.repository.findByUserId(
      userId,
      { limit, offset },
      filters
    )
    if (transactionsResult.isErr()) {
      return Result.err(transactionsResult.getError())
    }
    const transactions = transactionsResult.getValue()

    // 5. 총 개수 조회
    const countResult = await this.repository.countByUserId(userId, filters)
    if (countResult.isErr()) {
      return Result.err(countResult.getError())
    }
    const total = countResult.getValue()

    // 6. DTO 변환
    const transactionDTOs = transactions.map(this.toDTO)
    const hasMore = offset + transactions.length < total

    return Result.ok({
      transactions: transactionDTOs,
      total,
      hasMore,
    })
  }

  /**
   * PointTransaction을 DTO로 변환
   */
  private toDTO(transaction: PointTransaction): TransactionDTO {
    const amount = transaction.amount.value
    const sign = amount >= 0 ? '+' : ''

    return {
      id: transaction.id.value,
      amount,
      formattedAmount: `${sign}${amount.toLocaleString()}P`,
      balanceAfter: transaction.balanceAfter.value,
      transactionType: transaction.transactionType.value,
      transactionTypeLabel: transaction.transactionType.label,
      referenceType: transaction.referenceType,
      referenceId: transaction.referenceId,
      description: transaction.description,
      createdAt: transaction.createdAt.toISOString(),
    }
  }
}
