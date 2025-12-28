/**
 * InternalReview Entity
 *
 * 내부 리뷰 (별점 + 코멘트) 엔티티
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors/DomainError'
import { Guard } from '@/shared/guard'
import { UserId } from '@/domain/value-objects'
import { ReviewId, Rating } from '../value-objects'

/**
 * 내부 리뷰 생성 입력
 */
export interface CreateInternalReviewInput {
  userId: UserId
  reportId: string
  rating: Rating
  comment: string
  isPublic: boolean
}

/**
 * DB Row 타입
 */
export interface InternalReviewRow {
  id: string
  user_id: string
  report_id: string
  rating: number
  comment: string | null
  is_public: boolean
  created_at: string
}

/**
 * InternalReview Entity
 */
export class InternalReview {
  private constructor(
    private readonly _id: ReviewId,
    private readonly _userId: UserId,
    private readonly _reportId: string,
    private readonly _rating: Rating,
    private readonly _comment: string | null,
    private _isPublic: boolean,
    private readonly _createdAt: Date
  ) {}

  // ========== Factory Methods ==========

  static create(input: CreateInternalReviewInput): Result<InternalReview, ValidationError> {
    // 보고서 ID 검증
    const reportGuard = Guard.againstEmpty(input.reportId, '보고서 ID')
    if (reportGuard.isErr()) {
      return Result.err(reportGuard.getError())
    }

    // 코멘트 검증 (10-500자)
    if (input.comment.length < 10) {
      return Result.err(ValidationError.invalidField('코멘트', '최소 10자 이상이어야 합니다'))
    }
    if (input.comment.length > 500) {
      return Result.err(ValidationError.invalidField('코멘트', '최대 500자까지 입력할 수 있습니다'))
    }

    return Result.ok(
      new InternalReview(
        ReviewId.generate(),
        input.userId,
        input.reportId,
        input.rating,
        input.comment,
        input.isPublic,
        new Date()
      )
    )
  }

  static fromPersistence(row: InternalReviewRow): InternalReview {
    return new InternalReview(
      ReviewId.fromTrustedSource(row.id),
      UserId.fromTrustedSource(row.user_id),
      row.report_id,
      Rating.fromTrustedSource(row.rating),
      row.comment,
      row.is_public,
      new Date(row.created_at)
    )
  }

  // ========== Getters ==========

  get id(): ReviewId {
    return this._id
  }

  get userId(): UserId {
    return this._userId
  }

  get reportId(): string {
    return this._reportId
  }

  get rating(): Rating {
    return this._rating
  }

  get comment(): string | null {
    return this._comment
  }

  get isPublic(): boolean {
    return this._isPublic
  }

  get createdAt(): Date {
    return this._createdAt
  }

  // ========== Business Logic ==========

  /**
   * 공개 상태 변경
   */
  togglePublic(): void {
    this._isPublic = !this._isPublic
  }

  /**
   * 공개 상태 설정
   */
  setPublic(isPublic: boolean): void {
    this._isPublic = isPublic
  }

  /**
   * 소유자 확인
   */
  isOwnedBy(userId: UserId): boolean {
    return this._userId.equals(userId)
  }

  // ========== Persistence ==========

  toPersistence(): InternalReviewRow {
    return {
      id: this._id.value,
      user_id: this._userId.value,
      report_id: this._reportId,
      rating: this._rating.value,
      comment: this._comment,
      is_public: this._isPublic,
      created_at: this._createdAt.toISOString(),
    }
  }

  equals(other: InternalReview): boolean {
    if (!(other instanceof InternalReview)) return false
    return this._id.equals(other._id)
  }
}
