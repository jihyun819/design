/**
 * TransactionType Value Object
 *
 * 포인트 트랜잭션 유형을 나타내는 열거형 값 객체
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors/DomainError'

/**
 * 트랜잭션 유형 값
 */
export enum TransactionTypeValue {
  BLOG_REVIEW = 'blog_review',
  INTERNAL_REVIEW = 'internal_review',
  REFERRAL = 'referral',
  ADMIN_GRANT = 'admin_grant',
  GIFTI_EXCHANGE = 'gifti_exchange',
  ADJUSTMENT = 'adjustment',
}

/**
 * 트랜잭션 유형별 메타데이터
 */
interface TransactionTypeMeta {
  label: string
  description: string
  isCredit: boolean // true: 적립, false: 차감
}

const TRANSACTION_TYPE_META: Record<TransactionTypeValue, TransactionTypeMeta> = {
  [TransactionTypeValue.BLOG_REVIEW]: {
    label: '블로그 리뷰',
    description: '블로그 리뷰 작성 보상',
    isCredit: true,
  },
  [TransactionTypeValue.INTERNAL_REVIEW]: {
    label: '내부 리뷰',
    description: '내부 리뷰 작성 보상',
    isCredit: true,
  },
  [TransactionTypeValue.REFERRAL]: {
    label: '친구 초대',
    description: '친구 초대 보상',
    isCredit: true,
  },
  [TransactionTypeValue.ADMIN_GRANT]: {
    label: '관리자 지급',
    description: '관리자 직접 지급',
    isCredit: true,
  },
  [TransactionTypeValue.GIFTI_EXCHANGE]: {
    label: '기프티콘 교환',
    description: '기프티콘 교환으로 차감',
    isCredit: false,
  },
  [TransactionTypeValue.ADJUSTMENT]: {
    label: '조정',
    description: '포인트 조정 (환불, 보정 등)',
    isCredit: true, // 보통 환불이므로 적립
  },
}

export class TransactionType {
  private constructor(private readonly _value: TransactionTypeValue) {
    Object.freeze(this)
  }

  /**
   * 트랜잭션 유형 생성 (검증 포함)
   */
  static create(value: string): Result<TransactionType, ValidationError> {
    if (!value) {
      return Result.err(ValidationError.required('트랜잭션 유형'))
    }

    if (!Object.values(TransactionTypeValue).includes(value as TransactionTypeValue)) {
      return Result.err(
        ValidationError.invalidField(
          '트랜잭션 유형',
          `유효하지 않은 유형입니다: ${value}. 허용: ${Object.values(TransactionTypeValue).join(', ')}`
        )
      )
    }

    return Result.ok(new TransactionType(value as TransactionTypeValue))
  }

  /**
   * 신뢰할 수 있는 소스에서 생성
   */
  static fromTrustedSource(value: string): TransactionType {
    return new TransactionType(value as TransactionTypeValue)
  }

  // ========== 팩토리 메서드 ==========

  static blogReview(): TransactionType {
    return new TransactionType(TransactionTypeValue.BLOG_REVIEW)
  }

  static internalReview(): TransactionType {
    return new TransactionType(TransactionTypeValue.INTERNAL_REVIEW)
  }

  static referral(): TransactionType {
    return new TransactionType(TransactionTypeValue.REFERRAL)
  }

  static adminGrant(): TransactionType {
    return new TransactionType(TransactionTypeValue.ADMIN_GRANT)
  }

  static giftiExchange(): TransactionType {
    return new TransactionType(TransactionTypeValue.GIFTI_EXCHANGE)
  }

  static adjustment(): TransactionType {
    return new TransactionType(TransactionTypeValue.ADJUSTMENT)
  }

  // ========== Getter ==========

  get value(): TransactionTypeValue {
    return this._value
  }

  get label(): string {
    return TRANSACTION_TYPE_META[this._value].label
  }

  get description(): string {
    return TRANSACTION_TYPE_META[this._value].description
  }

  /**
   * 적립 유형인지 (양수 트랜잭션)
   */
  isCredit(): boolean {
    return TRANSACTION_TYPE_META[this._value].isCredit
  }

  /**
   * 차감 유형인지 (음수 트랜잭션)
   */
  isDebit(): boolean {
    return !this.isCredit()
  }

  // ========== 유형별 체크 ==========

  isBlogReview(): boolean {
    return this._value === TransactionTypeValue.BLOG_REVIEW
  }

  isInternalReview(): boolean {
    return this._value === TransactionTypeValue.INTERNAL_REVIEW
  }

  isReferral(): boolean {
    return this._value === TransactionTypeValue.REFERRAL
  }

  isAdminGrant(): boolean {
    return this._value === TransactionTypeValue.ADMIN_GRANT
  }

  isGiftiExchange(): boolean {
    return this._value === TransactionTypeValue.GIFTI_EXCHANGE
  }

  isAdjustment(): boolean {
    return this._value === TransactionTypeValue.ADJUSTMENT
  }

  /**
   * 리뷰 관련 유형인지
   */
  isReviewRelated(): boolean {
    return this.isBlogReview() || this.isInternalReview()
  }

  // ========== 비교 ==========

  equals(other: TransactionType): boolean {
    if (!(other instanceof TransactionType)) return false
    return this._value === other._value
  }

  toString(): string {
    return this._value
  }
}
