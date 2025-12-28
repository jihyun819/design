/**
 * PointTransaction Entity
 *
 * 포인트 트랜잭션 엔티티 (Aggregate Root)
 * - 포인트 적립/차감 기록
 * - 불변성 보장
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors/DomainError'
import { Guard } from '@/shared/guard'
import { UserId } from '@/domain/value-objects'
import { TransactionId, PointAmount, TransactionType } from '../value-objects'

/**
 * 트랜잭션 생성 입력
 */
export interface CreateTransactionInput {
  userId: UserId
  amount: PointAmount
  balanceAfter: PointAmount
  transactionType: TransactionType
  referenceType?: string
  referenceId?: string
  description: string
  metadata?: Record<string, unknown>
}

/**
 * DB Row 타입
 */
export interface PointTransactionRow {
  id: string
  user_id: string
  amount: number
  balance_after: number
  transaction_type: string
  reference_type: string | null
  reference_id: string | null
  description: string
  metadata: Record<string, unknown> | null
  created_at: string
}

/**
 * PointTransaction Entity
 */
export class PointTransaction {
  private constructor(
    private readonly _id: TransactionId,
    private readonly _userId: UserId,
    private readonly _amount: PointAmount,
    private readonly _balanceAfter: PointAmount,
    private readonly _transactionType: TransactionType,
    private readonly _referenceType: string | null,
    private readonly _referenceId: string | null,
    private readonly _description: string,
    private readonly _metadata: Record<string, unknown> | null,
    private readonly _createdAt: Date
  ) {
    Object.freeze(this)
  }

  // ========== Factory Methods ==========

  /**
   * 새 트랜잭션 생성
   */
  static create(input: CreateTransactionInput): Result<PointTransaction, ValidationError> {
    // 설명 검증
    const descGuard = Guard.againstEmpty(input.description, '설명')
    if (descGuard.isErr()) {
      return Result.err(descGuard.getError())
    }

    // 금액과 트랜잭션 유형 일관성 검증
    if (input.transactionType.isCredit() && input.amount.isNegative()) {
      return Result.err(
        ValidationError.invalidField('금액', '적립 유형에서는 양수 금액이 필요합니다')
      )
    }

    if (input.transactionType.isDebit() && input.amount.isPositive()) {
      return Result.err(
        ValidationError.invalidField('금액', '차감 유형에서는 음수 금액이 필요합니다')
      )
    }

    const transaction = new PointTransaction(
      TransactionId.generate(),
      input.userId,
      input.amount,
      input.balanceAfter,
      input.transactionType,
      input.referenceType ?? null,
      input.referenceId ?? null,
      input.description,
      input.metadata ?? null,
      new Date()
    )

    return Result.ok(transaction)
  }

  /**
   * DB에서 복원
   */
  static fromPersistence(row: PointTransactionRow): PointTransaction {
    return new PointTransaction(
      TransactionId.fromTrustedSource(row.id),
      UserId.fromTrustedSource(row.user_id),
      PointAmount.fromTrustedSource(row.amount),
      PointAmount.fromTrustedSource(row.balance_after),
      TransactionType.fromTrustedSource(row.transaction_type),
      row.reference_type,
      row.reference_id,
      row.description,
      row.metadata,
      new Date(row.created_at)
    )
  }

  // ========== Getters ==========

  get id(): TransactionId {
    return this._id
  }

  get userId(): UserId {
    return this._userId
  }

  get amount(): PointAmount {
    return this._amount
  }

  get balanceAfter(): PointAmount {
    return this._balanceAfter
  }

  get transactionType(): TransactionType {
    return this._transactionType
  }

  get referenceType(): string | null {
    return this._referenceType
  }

  get referenceId(): string | null {
    return this._referenceId
  }

  get description(): string {
    return this._description
  }

  get metadata(): Record<string, unknown> | null {
    return this._metadata
  }

  get createdAt(): Date {
    return this._createdAt
  }

  // ========== Business Logic ==========

  /**
   * 적립 트랜잭션인지
   */
  isCredit(): boolean {
    return this._amount.isPositive()
  }

  /**
   * 차감 트랜잭션인지
   */
  isDebit(): boolean {
    return this._amount.isNegative()
  }

  /**
   * 특정 참조와 연결되어 있는지
   */
  hasReference(type: string, id: string): boolean {
    return this._referenceType === type && this._referenceId === id
  }

  /**
   * 리뷰 관련 트랜잭션인지
   */
  isReviewRelated(): boolean {
    return this._transactionType.isReviewRelated()
  }

  // ========== Persistence ==========

  /**
   * DB Row로 변환
   */
  toPersistence(): PointTransactionRow {
    return {
      id: this._id.value,
      user_id: this._userId.value,
      amount: this._amount.value,
      balance_after: this._balanceAfter.value,
      transaction_type: this._transactionType.value,
      reference_type: this._referenceType,
      reference_id: this._referenceId,
      description: this._description,
      metadata: this._metadata,
      created_at: this._createdAt.toISOString(),
    }
  }

  // ========== Comparison ==========

  equals(other: PointTransaction): boolean {
    if (!(other instanceof PointTransaction)) return false
    return this._id.equals(other._id)
  }
}
