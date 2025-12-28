/**
 * ExternalReviewStatus Value Object
 *
 * 외부 리뷰(블로그 리뷰) 상태 머신
 */

import { Result } from '@/shared/result'
import { ValidationError, BusinessRuleError } from '@/domain/errors/DomainError'

/**
 * 상태 값
 */
export enum ExternalReviewStatusValue {
  PENDING = 'pending',
  PENDING_VERIFICATION = 'pending_verification',
  VERIFIED = 'verified',
  MANUAL_REVIEW = 'manual_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

/**
 * 상태 전이 규칙
 */
const ALLOWED_TRANSITIONS: Record<ExternalReviewStatusValue, ExternalReviewStatusValue[]> = {
  [ExternalReviewStatusValue.PENDING]: [
    ExternalReviewStatusValue.PENDING_VERIFICATION,
    ExternalReviewStatusValue.VERIFIED,
    ExternalReviewStatusValue.MANUAL_REVIEW,
  ],
  [ExternalReviewStatusValue.PENDING_VERIFICATION]: [
    ExternalReviewStatusValue.VERIFIED,
    ExternalReviewStatusValue.MANUAL_REVIEW,
  ],
  [ExternalReviewStatusValue.VERIFIED]: [
    ExternalReviewStatusValue.APPROVED,
    ExternalReviewStatusValue.REJECTED,
    ExternalReviewStatusValue.MANUAL_REVIEW,
  ],
  [ExternalReviewStatusValue.MANUAL_REVIEW]: [
    ExternalReviewStatusValue.APPROVED,
    ExternalReviewStatusValue.REJECTED,
  ],
  [ExternalReviewStatusValue.APPROVED]: [],
  [ExternalReviewStatusValue.REJECTED]: [],
}

/**
 * 상태별 메타데이터
 */
interface StatusMeta {
  label: string
  description: string
  isFinal: boolean
  canAwardPoints: boolean
}

const STATUS_META: Record<ExternalReviewStatusValue, StatusMeta> = {
  [ExternalReviewStatusValue.PENDING]: {
    label: '대기',
    description: '검증 대기 중',
    isFinal: false,
    canAwardPoints: false,
  },
  [ExternalReviewStatusValue.PENDING_VERIFICATION]: {
    label: '검증 중',
    description: '자동 검증 진행 중',
    isFinal: false,
    canAwardPoints: false,
  },
  [ExternalReviewStatusValue.VERIFIED]: {
    label: '검증 완료',
    description: '자동 검증 완료, 관리자 승인 대기',
    isFinal: false,
    canAwardPoints: false,
  },
  [ExternalReviewStatusValue.MANUAL_REVIEW]: {
    label: '수동 검토',
    description: '관리자 수동 검토 필요',
    isFinal: false,
    canAwardPoints: false,
  },
  [ExternalReviewStatusValue.APPROVED]: {
    label: '승인',
    description: '리뷰 승인됨',
    isFinal: true,
    canAwardPoints: true,
  },
  [ExternalReviewStatusValue.REJECTED]: {
    label: '거부',
    description: '리뷰 거부됨',
    isFinal: true,
    canAwardPoints: false,
  },
}

export class ExternalReviewStatus {
  private constructor(private readonly _value: ExternalReviewStatusValue) {
    Object.freeze(this)
  }

  static create(value: string): Result<ExternalReviewStatus, ValidationError> {
    if (!value) {
      return Result.err(ValidationError.required('외부 리뷰 상태'))
    }

    if (!Object.values(ExternalReviewStatusValue).includes(value as ExternalReviewStatusValue)) {
      return Result.err(
        ValidationError.invalidField(
          '외부 리뷰 상태',
          `유효하지 않은 상태입니다: ${value}`
        )
      )
    }

    return Result.ok(new ExternalReviewStatus(value as ExternalReviewStatusValue))
  }

  static fromTrustedSource(value: string): ExternalReviewStatus {
    return new ExternalReviewStatus(value as ExternalReviewStatusValue)
  }

  // ========== Factory Methods ==========

  static pending(): ExternalReviewStatus {
    return new ExternalReviewStatus(ExternalReviewStatusValue.PENDING)
  }

  static pendingVerification(): ExternalReviewStatus {
    return new ExternalReviewStatus(ExternalReviewStatusValue.PENDING_VERIFICATION)
  }

  static verified(): ExternalReviewStatus {
    return new ExternalReviewStatus(ExternalReviewStatusValue.VERIFIED)
  }

  static manualReview(): ExternalReviewStatus {
    return new ExternalReviewStatus(ExternalReviewStatusValue.MANUAL_REVIEW)
  }

  static approved(): ExternalReviewStatus {
    return new ExternalReviewStatus(ExternalReviewStatusValue.APPROVED)
  }

  static rejected(): ExternalReviewStatus {
    return new ExternalReviewStatus(ExternalReviewStatusValue.REJECTED)
  }

  // ========== Getters ==========

  get value(): ExternalReviewStatusValue {
    return this._value
  }

  get label(): string {
    return STATUS_META[this._value].label
  }

  get description(): string {
    return STATUS_META[this._value].description
  }

  // ========== State Checks ==========

  isPending(): boolean {
    return this._value === ExternalReviewStatusValue.PENDING
  }

  isPendingVerification(): boolean {
    return this._value === ExternalReviewStatusValue.PENDING_VERIFICATION
  }

  isVerified(): boolean {
    return this._value === ExternalReviewStatusValue.VERIFIED
  }

  isManualReview(): boolean {
    return this._value === ExternalReviewStatusValue.MANUAL_REVIEW
  }

  isApproved(): boolean {
    return this._value === ExternalReviewStatusValue.APPROVED
  }

  isRejected(): boolean {
    return this._value === ExternalReviewStatusValue.REJECTED
  }

  isFinal(): boolean {
    return STATUS_META[this._value].isFinal
  }

  canAwardPoints(): boolean {
    return STATUS_META[this._value].canAwardPoints
  }

  /**
   * 검토 대기 상태인지 (관리자 액션 필요)
   */
  needsReview(): boolean {
    return this.isVerified() || this.isManualReview()
  }

  // ========== State Transitions ==========

  /**
   * 상태 전이 가능 여부 확인
   */
  canTransitionTo(nextStatus: ExternalReviewStatus): boolean {
    return ALLOWED_TRANSITIONS[this._value].includes(nextStatus._value)
  }

  /**
   * 상태 전이
   */
  transitionTo(nextStatus: ExternalReviewStatus): Result<ExternalReviewStatus, BusinessRuleError> {
    if (!this.canTransitionTo(nextStatus)) {
      return Result.err(
        BusinessRuleError.violation(
          '상태 전이 규칙',
          `${this.label}에서 ${nextStatus.label}(으)로 전이할 수 없습니다`
        )
      )
    }

    return Result.ok(nextStatus)
  }

  /**
   * 가능한 다음 상태 목록
   */
  getNextPossibleStatuses(): ExternalReviewStatus[] {
    return ALLOWED_TRANSITIONS[this._value].map(
      (value) => new ExternalReviewStatus(value)
    )
  }

  // ========== Comparison ==========

  equals(other: ExternalReviewStatus): boolean {
    if (!(other instanceof ExternalReviewStatus)) return false
    return this._value === other._value
  }

  toString(): string {
    return this._value
  }
}
