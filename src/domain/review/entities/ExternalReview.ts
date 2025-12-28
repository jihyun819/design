/**
 * ExternalReview Entity
 *
 * 외부 리뷰 (블로그 리뷰) 엔티티
 * - 상태 머신 포함
 * - 포인트 보상 연동
 */

import { Result } from '@/shared/result'
import { ValidationError, BusinessRuleError } from '@/domain/errors/DomainError'
import { UserId } from '@/domain/value-objects'
import { ReviewId, ExternalReviewStatus, BlogUrl } from '../value-objects'

/**
 * 외부 리뷰 생성 입력
 */
export interface CreateExternalReviewInput {
  userId: UserId
  reportId?: string
  blogUrl: BlogUrl
}

/**
 * 등급 계산 정보
 */
export interface TierCalculation {
  tierId: string
  tierScore: number
  keywordsMatched: string[]
  details?: Record<string, unknown>
}

/**
 * DB Row 타입
 */
export interface ExternalReviewRow {
  id: string
  user_id: string
  report_id: string | null
  blog_url: string
  title_extracted: string | null
  content_extracted: string | null
  keyword_matched: string[]
  status: string
  payback_amount: number | null
  payback_status: string | null
  verified_at: string | null
  admin_comment: string | null
  auto_tier_id: string | null
  auto_tier_score: number | null
  tier_calculation: Record<string, unknown> | null
  retry_count: number
  last_retry_at: string | null
  created_at: string
}

/**
 * ExternalReview Entity
 */
export class ExternalReview {
  private constructor(
    private readonly _id: ReviewId,
    private readonly _userId: UserId,
    private readonly _reportId: string | null,
    private readonly _blogUrl: BlogUrl,
    private _titleExtracted: string | null,
    private _contentExtracted: string | null,
    private _keywordMatched: string[],
    private _status: ExternalReviewStatus,
    private _paybackAmount: number | null,
    private _paybackStatus: 'pending' | 'paid' | null,
    private _verifiedAt: Date | null,
    private _adminComment: string | null,
    private _tierCalculation: TierCalculation | null,
    private _retryCount: number,
    private _lastRetryAt: Date | null,
    private readonly _createdAt: Date
  ) {}

  // ========== Factory Methods ==========

  static create(input: CreateExternalReviewInput): Result<ExternalReview, ValidationError> {
    return Result.ok(
      new ExternalReview(
        ReviewId.generate(),
        input.userId,
        input.reportId ?? null,
        input.blogUrl,
        null,
        null,
        [],
        ExternalReviewStatus.pending(),
        null,
        null,
        null,
        null,
        null,
        0,
        null,
        new Date()
      )
    )
  }

  static fromPersistence(row: ExternalReviewRow): ExternalReview {
    return new ExternalReview(
      ReviewId.fromTrustedSource(row.id),
      UserId.fromTrustedSource(row.user_id),
      row.report_id,
      BlogUrl.fromTrustedSource(row.blog_url),
      row.title_extracted,
      row.content_extracted,
      row.keyword_matched || [],
      ExternalReviewStatus.fromTrustedSource(row.status),
      row.payback_amount,
      row.payback_status as 'pending' | 'paid' | null,
      row.verified_at ? new Date(row.verified_at) : null,
      row.admin_comment,
      row.tier_calculation
        ? {
            tierId: row.auto_tier_id || '',
            tierScore: row.auto_tier_score || 0,
            keywordsMatched: row.keyword_matched || [],
            details: row.tier_calculation,
          }
        : null,
      row.retry_count || 0,
      row.last_retry_at ? new Date(row.last_retry_at) : null,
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

  get reportId(): string | null {
    return this._reportId
  }

  get blogUrl(): BlogUrl {
    return this._blogUrl
  }

  get titleExtracted(): string | null {
    return this._titleExtracted
  }

  get contentExtracted(): string | null {
    return this._contentExtracted
  }

  get keywordMatched(): string[] {
    return [...this._keywordMatched]
  }

  get status(): ExternalReviewStatus {
    return this._status
  }

  get paybackAmount(): number | null {
    return this._paybackAmount
  }

  get paybackStatus(): 'pending' | 'paid' | null {
    return this._paybackStatus
  }

  get verifiedAt(): Date | null {
    return this._verifiedAt
  }

  get adminComment(): string | null {
    return this._adminComment
  }

  get tierCalculation(): TierCalculation | null {
    return this._tierCalculation
  }

  get retryCount(): number {
    return this._retryCount
  }

  get createdAt(): Date {
    return this._createdAt
  }

  // ========== State Transitions ==========

  /**
   * 검증 시작
   */
  startVerification(): Result<void, BusinessRuleError> {
    const nextStatus = ExternalReviewStatus.pendingVerification()
    const result = this._status.transitionTo(nextStatus)
    if (result.isErr()) return Result.err(result.getError())

    this._status = nextStatus
    this._lastRetryAt = new Date()
    this._retryCount++

    return Result.ok(undefined)
  }

  /**
   * 검증 완료 (자동)
   */
  completeVerification(
    tierCalculation: TierCalculation,
    extractedContent: { title: string; content: string }
  ): Result<void, BusinessRuleError> {
    const nextStatus = ExternalReviewStatus.verified()
    const result = this._status.transitionTo(nextStatus)
    if (result.isErr()) return Result.err(result.getError())

    this._status = nextStatus
    this._tierCalculation = tierCalculation
    this._titleExtracted = extractedContent.title
    this._contentExtracted = extractedContent.content
    this._keywordMatched = tierCalculation.keywordsMatched
    this._verifiedAt = new Date()

    return Result.ok(undefined)
  }

  /**
   * 수동 검토 필요로 설정
   */
  requireManualReview(reason?: string): Result<void, BusinessRuleError> {
    const nextStatus = ExternalReviewStatus.manualReview()
    const result = this._status.transitionTo(nextStatus)
    if (result.isErr()) return Result.err(result.getError())

    this._status = nextStatus
    if (reason) {
      this._adminComment = reason
    }

    return Result.ok(undefined)
  }

  /**
   * 승인 (관리자)
   */
  approve(paybackAmount: number, adminComment?: string): Result<void, BusinessRuleError> {
    const nextStatus = ExternalReviewStatus.approved()
    const result = this._status.transitionTo(nextStatus)
    if (result.isErr()) return Result.err(result.getError())

    this._status = nextStatus
    this._paybackAmount = paybackAmount
    this._paybackStatus = 'pending'
    if (adminComment) {
      this._adminComment = adminComment
    }

    return Result.ok(undefined)
  }

  /**
   * 거부 (관리자)
   */
  reject(adminComment: string): Result<void, BusinessRuleError> {
    const nextStatus = ExternalReviewStatus.rejected()
    const result = this._status.transitionTo(nextStatus)
    if (result.isErr()) return Result.err(result.getError())

    this._status = nextStatus
    this._adminComment = adminComment

    return Result.ok(undefined)
  }

  /**
   * 포인트 지급 완료 표시
   */
  markPointsPaid(): void {
    if (this._paybackStatus === 'pending') {
      this._paybackStatus = 'paid'
    }
  }

  // ========== Business Logic ==========

  /**
   * 소유자 확인
   */
  isOwnedBy(userId: UserId): boolean {
    return this._userId.equals(userId)
  }

  /**
   * 포인트 지급 가능 여부
   */
  canAwardPoints(): boolean {
    return (
      this._status.isApproved() &&
      this._paybackAmount !== null &&
      this._paybackAmount > 0 &&
      this._paybackStatus === 'pending'
    )
  }

  /**
   * 재시도 가능 여부
   */
  canRetry(): boolean {
    return this._status.isPendingVerification() && this._retryCount < 3
  }

  // ========== Persistence ==========

  toPersistence(): ExternalReviewRow {
    return {
      id: this._id.value,
      user_id: this._userId.value,
      report_id: this._reportId,
      blog_url: this._blogUrl.value,
      title_extracted: this._titleExtracted,
      content_extracted: this._contentExtracted,
      keyword_matched: this._keywordMatched,
      status: this._status.value,
      payback_amount: this._paybackAmount,
      payback_status: this._paybackStatus,
      verified_at: this._verifiedAt?.toISOString() ?? null,
      admin_comment: this._adminComment,
      auto_tier_id: this._tierCalculation?.tierId ?? null,
      auto_tier_score: this._tierCalculation?.tierScore ?? null,
      tier_calculation: this._tierCalculation?.details ?? null,
      retry_count: this._retryCount,
      last_retry_at: this._lastRetryAt?.toISOString() ?? null,
      created_at: this._createdAt.toISOString(),
    }
  }

  equals(other: ExternalReview): boolean {
    if (!(other instanceof ExternalReview)) return false
    return this._id.equals(other._id)
  }
}
