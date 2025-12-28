/**
 * IPointTransactionRepository
 *
 * 포인트 트랜잭션 저장소 포트 (인터페이스)
 */

import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { UserId } from '@/domain/value-objects'
import {
  PointTransaction,
  TransactionId,
  TransactionNotFoundError,
  DuplicateTransactionError,
} from '@/domain/points'

/**
 * 페이지네이션 옵션
 */
export interface PaginationOptions {
  limit: number
  offset: number
}

/**
 * 트랜잭션 필터 옵션
 */
export interface TransactionFilterOptions {
  transactionType?: string
  referenceType?: string
  startDate?: Date
  endDate?: Date
}

/**
 * 포인트 트랜잭션 저장소 인터페이스
 */
export interface IPointTransactionRepository {
  /**
   * ID로 트랜잭션 조회
   */
  findById(
    id: TransactionId
  ): Promise<Result<PointTransaction, TransactionNotFoundError | InfrastructureError>>

  /**
   * 사용자 ID로 트랜잭션 목록 조회
   */
  findByUserId(
    userId: UserId,
    options?: PaginationOptions,
    filters?: TransactionFilterOptions
  ): Promise<Result<PointTransaction[], InfrastructureError>>

  /**
   * 사용자의 트랜잭션 개수 조회
   */
  countByUserId(
    userId: UserId,
    filters?: TransactionFilterOptions
  ): Promise<Result<number, InfrastructureError>>

  /**
   * 참조로 트랜잭션 조회
   */
  findByReference(
    referenceType: string,
    referenceId: string
  ): Promise<Result<PointTransaction | null, InfrastructureError>>

  /**
   * 중복 트랜잭션 확인
   */
  existsByReference(
    referenceType: string,
    referenceId: string
  ): Promise<Result<boolean, InfrastructureError>>

  /**
   * 새 트랜잭션 저장
   */
  save(
    transaction: PointTransaction
  ): Promise<Result<void, DuplicateTransactionError | InfrastructureError>>

  /**
   * 사용자의 현재 잔액 조회
   */
  getCurrentBalance(userId: UserId): Promise<Result<number, InfrastructureError>>

  /**
   * 잔액 업데이트 (트랜잭션과 함께)
   */
  updateBalanceWithTransaction(
    userId: UserId,
    newBalance: number,
    transaction: PointTransaction
  ): Promise<Result<void, InfrastructureError>>
}
