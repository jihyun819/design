/**
 * Point Repository Interface
 *
 * 포인트 도메인의 Repository 인터페이스
 * 포인트 잔액 및 트랜잭션 관련 영속성 연산 정의
 */

import { Result } from '@/shared/result'
import { DomainError } from '@/domain/errors'
import { UserId } from '@/domain/value-objects/UserId'
import { Money } from '@/domain/value-objects/Money'
import { IRepository, PaginatedResult, PaginationOptions } from './IRepository'

/**
 * 포인트 트랜잭션 타입
 */
export type PointTransactionType =
  | 'blog_review'      // 블로그 리뷰 승인
  | 'internal_review'  // 내부 리뷰 작성
  | 'referral'         // 친구 초대
  | 'admin_grant'      // 관리자 직접 지급
  | 'gifti_exchange'   // 기프티콘 교환 (차감)
  | 'adjustment'       // 조정 (환불, 보정 등)

/**
 * 포인트 잔액 Entity (간소화)
 */
export interface PointBalance {
  userId: UserId
  balance: Money
  updatedAt: Date
}

/**
 * 포인트 트랜잭션 Entity
 */
export interface PointTransaction {
  id: string
  userId: UserId
  amount: Money
  balanceAfter: Money
  transactionType: PointTransactionType
  referenceType?: string
  referenceId?: string
  description: string
  metadata?: Record<string, unknown>
  createdAt: Date
}

/**
 * 포인트 트랜잭션 생성 DTO
 */
export interface CreatePointTransactionDTO {
  userId: UserId
  amount: Money
  transactionType: PointTransactionType
  referenceType?: string
  referenceId?: string
  description: string
  metadata?: Record<string, unknown>
}

/**
 * Point Repository 인터페이스
 */
export interface IPointRepository extends IRepository<PointBalance, UserId> {
  /**
   * 사용자 포인트 잔액 조회
   * @param userId 사용자 ID
   */
  getBalance(userId: UserId): Promise<Result<Money, DomainError>>

  /**
   * 포인트 트랜잭션 추가 및 잔액 업데이트
   * 트랜잭션과 잔액 업데이트를 원자적으로 처리
   * @param transaction 트랜잭션 정보
   */
  addTransaction(
    transaction: CreatePointTransactionDTO
  ): Promise<Result<PointTransaction, DomainError>>

  /**
   * 사용자의 포인트 트랜잭션 내역 조회
   * @param userId 사용자 ID
   * @param options 페이지네이션 옵션
   */
  getTransactions(
    userId: UserId,
    options?: PaginationOptions
  ): Promise<Result<PaginatedResult<PointTransaction>, DomainError>>

  /**
   * 특정 기간 내 트랜잭션 합계 조회 (보안 체크용)
   * @param userId 사용자 ID
   * @param transactionType 트랜잭션 타입
   * @param since 시작 시간
   */
  sumTransactionsSince(
    userId: UserId,
    transactionType: PointTransactionType,
    since: Date
  ): Promise<Result<Money, DomainError>>

  /**
   * 특정 기간 내 트랜잭션 수 조회 (보안 체크용)
   * @param userId 사용자 ID
   * @param transactionType 트랜잭션 타입
   * @param since 시작 시간
   */
  countTransactionsSince(
    userId: UserId,
    transactionType: PointTransactionType,
    since: Date
  ): Promise<Result<number, DomainError>>
}
