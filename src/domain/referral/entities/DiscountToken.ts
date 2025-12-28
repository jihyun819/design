/**
 * DiscountToken Entity
 *
 * 할인 토큰 엔티티
 * - 레퍼럴 할인, 프로모션 쿠폰, 이벤트 쿠폰 등
 * - 사용 상태, 만료 관리
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors/DomainError'
import { UserId } from '@/domain/value-objects'
import { ReferralError } from '../errors'

/**
 * 토큰 유형
 */
export enum DiscountTokenType {
  REFERRAL = 'referral',     // 레퍼럴 할인
  PROMOTION = 'promotion',   // 프로모션 쿠폰
  WELCOME = 'welcome',       // 신규 가입 쿠폰
  EVENT = 'event',           // 이벤트 쿠폰
}

/**
 * 할인 유형
 */
export enum DiscountType {
  FIXED = 'fixed',       // 고정 금액 할인
  PERCENT = 'percent',   // 퍼센트 할인
}

/**
 * DB Row 타입
 */
export interface DiscountTokenRow {
  id: string
  user_id: string
  referral_id: string | null
  token_type: string
  discount_amount: number
  discount_type: string
  min_purchase_amount: number
  is_used: boolean
  used_at: string | null
  used_payment_id: string | null
  expires_at: string
  description: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

/**
 * 토큰 생성 입력
 */
export interface CreateDiscountTokenInput {
  userId: UserId
  referralId?: string
  tokenType: DiscountTokenType
  discountAmount: number
  discountType?: DiscountType
  minPurchaseAmount?: number
  expiresAt: Date
  description?: string
  metadata?: Record<string, unknown>
}

/**
 * DiscountToken Entity
 */
export class DiscountToken {
  private constructor(
    private readonly _id: string,
    private readonly _userId: UserId,
    private readonly _referralId: string | null,
    private readonly _tokenType: DiscountTokenType,
    private readonly _discountAmount: number,
    private readonly _discountType: DiscountType,
    private readonly _minPurchaseAmount: number,
    private _isUsed: boolean,
    private _usedAt: Date | null,
    private _usedPaymentId: string | null,
    private readonly _expiresAt: Date,
    private readonly _description: string | null,
    private readonly _metadata: Record<string, unknown> | null,
    private readonly _createdAt: Date
  ) {}

  // ========== Factory Methods ==========

  /**
   * 새 토큰 생성
   */
  static create(input: CreateDiscountTokenInput): Result<DiscountToken, ValidationError> {
    if (input.discountAmount <= 0) {
      return Result.err(ValidationError.invalidField('할인 금액', '0보다 커야 합니다'))
    }

    if (input.expiresAt <= new Date()) {
      return Result.err(ValidationError.invalidField('만료 시간', '현재보다 미래여야 합니다'))
    }

    const token = new DiscountToken(
      crypto.randomUUID(),
      input.userId,
      input.referralId ?? null,
      input.tokenType,
      input.discountAmount,
      input.discountType ?? DiscountType.FIXED,
      input.minPurchaseAmount ?? 0,
      false,
      null,
      null,
      input.expiresAt,
      input.description ?? null,
      input.metadata ?? null,
      new Date()
    )

    return Result.ok(token)
  }

  /**
   * 레퍼럴용 토큰 생성 (편의 메서드)
   */
  static createForReferral(
    userId: UserId,
    referralId: string,
    discountAmount: number,
    expiresAt: Date
  ): Result<DiscountToken, ValidationError> {
    return DiscountToken.create({
      userId,
      referralId,
      tokenType: DiscountTokenType.REFERRAL,
      discountAmount,
      discountType: DiscountType.FIXED,
      expiresAt,
      description: '친구 초대 할인',
    })
  }

  /**
   * DB에서 복원
   */
  static fromPersistence(row: DiscountTokenRow): DiscountToken {
    return new DiscountToken(
      row.id,
      UserId.fromTrustedSource(row.user_id),
      row.referral_id,
      row.token_type as DiscountTokenType,
      row.discount_amount,
      row.discount_type as DiscountType,
      row.min_purchase_amount,
      row.is_used,
      row.used_at ? new Date(row.used_at) : null,
      row.used_payment_id,
      new Date(row.expires_at),
      row.description,
      row.metadata,
      new Date(row.created_at)
    )
  }

  // ========== Getters ==========

  get id(): string {
    return this._id
  }

  get userId(): UserId {
    return this._userId
  }

  get referralId(): string | null {
    return this._referralId
  }

  get tokenType(): DiscountTokenType {
    return this._tokenType
  }

  get discountAmount(): number {
    return this._discountAmount
  }

  get discountType(): DiscountType {
    return this._discountType
  }

  get minPurchaseAmount(): number {
    return this._minPurchaseAmount
  }

  get isUsed(): boolean {
    return this._isUsed
  }

  get usedAt(): Date | null {
    return this._usedAt
  }

  get usedPaymentId(): string | null {
    return this._usedPaymentId
  }

  get expiresAt(): Date {
    return this._expiresAt
  }

  get description(): string | null {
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
   * 만료 여부
   */
  isExpired(): boolean {
    return new Date() > this._expiresAt
  }

  /**
   * 사용 가능 여부
   */
  canUse(): boolean {
    return !this._isUsed && !this.isExpired()
  }

  /**
   * 주어진 금액에 적용 가능한지 확인
   */
  canApplyTo(purchaseAmount: number): Result<void, ReferralError> {
    if (this._isUsed) {
      return Result.err(ReferralError.tokenAlreadyUsed())
    }

    if (this.isExpired()) {
      return Result.err(ReferralError.tokenExpired())
    }

    if (purchaseAmount < this._minPurchaseAmount) {
      return Result.err(ReferralError.minPurchaseNotMet(this._minPurchaseAmount))
    }

    return Result.ok(undefined)
  }

  /**
   * 실제 할인 금액 계산
   */
  calculateDiscount(purchaseAmount: number): number {
    if (this._discountType === DiscountType.PERCENT) {
      return Math.floor(purchaseAmount * this._discountAmount / 100)
    }
    // 고정 금액: 결제 금액을 초과하지 않도록
    return Math.min(this._discountAmount, purchaseAmount)
  }

  /**
   * 토큰 사용 처리
   */
  markAsUsed(paymentId: string): void {
    if (this._isUsed) {
      throw new Error('이미 사용된 토큰입니다')
    }

    this._isUsed = true
    this._usedAt = new Date()
    this._usedPaymentId = paymentId
  }

  /**
   * 남은 시간 (밀리초)
   */
  getRemainingTime(): number {
    return Math.max(0, this._expiresAt.getTime() - Date.now())
  }

  /**
   * 남은 시간 (포맷된 문자열)
   */
  getRemainingTimeFormatted(): string {
    const remaining = this.getRemainingTime()
    if (remaining <= 0) return '만료됨'

    const hours = Math.floor(remaining / (1000 * 60 * 60))
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60))

    if (hours > 0) {
      return `${hours}시간 ${minutes}분 남음`
    }
    return `${minutes}분 남음`
  }

  // ========== Persistence ==========

  toPersistence(): DiscountTokenRow {
    return {
      id: this._id,
      user_id: this._userId.value,
      referral_id: this._referralId,
      token_type: this._tokenType,
      discount_amount: this._discountAmount,
      discount_type: this._discountType,
      min_purchase_amount: this._minPurchaseAmount,
      is_used: this._isUsed,
      used_at: this._usedAt?.toISOString() ?? null,
      used_payment_id: this._usedPaymentId,
      expires_at: this._expiresAt.toISOString(),
      description: this._description,
      metadata: this._metadata,
      created_at: this._createdAt.toISOString(),
    }
  }

  // ========== Comparison ==========

  equals(other: DiscountToken): boolean {
    if (!(other instanceof DiscountToken)) return false
    return this._id === other._id
  }
}
