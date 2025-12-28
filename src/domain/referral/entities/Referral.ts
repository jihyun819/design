/**
 * Referral Entity
 *
 * 레퍼럴(친구 초대) 엔티티
 * - 초대자와 피초대자 관계 관리
 * - 상태 관리 (pending → active → completed/expired)
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors/DomainError'
import { UserId } from '@/domain/value-objects'
import { ReferralCode } from '../value-objects'

/**
 * 레퍼럴 상태
 */
export enum ReferralStatus {
  PENDING = 'pending',     // 초대 코드 생성됨, 아직 사용 안됨
  ACTIVE = 'active',       // 피초대자가 가입함, 할인 토큰 발급됨
  COMPLETED = 'completed', // 피초대자 첫 구매 완료, 초대자 포인트 지급됨
  EXPIRED = 'expired',     // 만료됨 (24시간 내 구매 안함)
}

/**
 * DB Row 타입
 */
export interface ReferralRow {
  id: string
  referrer_id: string
  referral_code: string
  referee_id: string | null
  status: string
  inviter_points_granted: number
  inviter_point_tx_id: string | null
  first_purchase_id: string | null
  discount_amount_applied: number
  created_at: string
  activated_at: string | null
  completed_at: string | null
  expires_at: string | null
}

/**
 * 레퍼럴 생성 입력
 */
export interface CreateReferralInput {
  referrerId: UserId
  referralCode?: ReferralCode // 없으면 자동 생성
}

/**
 * Referral Entity
 */
export class Referral {
  private constructor(
    private readonly _id: string,
    private readonly _referrerId: UserId,
    private readonly _referralCode: ReferralCode,
    private _refereeId: UserId | null,
    private _status: ReferralStatus,
    private _inviterPointsGranted: number,
    private _inviterPointTxId: string | null,
    private _firstPurchaseId: string | null,
    private _discountAmountApplied: number,
    private readonly _createdAt: Date,
    private _activatedAt: Date | null,
    private _completedAt: Date | null,
    private _expiresAt: Date | null
  ) {}

  // ========== Factory Methods ==========

  /**
   * 새 레퍼럴 생성 (초대자가 코드 생성 시)
   */
  static create(input: CreateReferralInput): Result<Referral, ValidationError> {
    const referralCode = input.referralCode ?? ReferralCode.generate()

    const referral = new Referral(
      crypto.randomUUID(),
      input.referrerId,
      referralCode,
      null, // referee는 나중에 설정
      ReferralStatus.PENDING,
      0,
      null,
      null,
      0,
      new Date(),
      null,
      null,
      null
    )

    return Result.ok(referral)
  }

  /**
   * DB에서 복원
   */
  static fromPersistence(row: ReferralRow): Referral {
    return new Referral(
      row.id,
      UserId.fromTrustedSource(row.referrer_id),
      ReferralCode.fromTrustedSource(row.referral_code),
      row.referee_id ? UserId.fromTrustedSource(row.referee_id) : null,
      row.status as ReferralStatus,
      row.inviter_points_granted,
      row.inviter_point_tx_id,
      row.first_purchase_id,
      row.discount_amount_applied,
      new Date(row.created_at),
      row.activated_at ? new Date(row.activated_at) : null,
      row.completed_at ? new Date(row.completed_at) : null,
      row.expires_at ? new Date(row.expires_at) : null
    )
  }

  // ========== Getters ==========

  get id(): string {
    return this._id
  }

  get referrerId(): UserId {
    return this._referrerId
  }

  get referralCode(): ReferralCode {
    return this._referralCode
  }

  get refereeId(): UserId | null {
    return this._refereeId
  }

  get status(): ReferralStatus {
    return this._status
  }

  get inviterPointsGranted(): number {
    return this._inviterPointsGranted
  }

  get inviterPointTxId(): string | null {
    return this._inviterPointTxId
  }

  get firstPurchaseId(): string | null {
    return this._firstPurchaseId
  }

  get discountAmountApplied(): number {
    return this._discountAmountApplied
  }

  get createdAt(): Date {
    return this._createdAt
  }

  get activatedAt(): Date | null {
    return this._activatedAt
  }

  get completedAt(): Date | null {
    return this._completedAt
  }

  get expiresAt(): Date | null {
    return this._expiresAt
  }

  // ========== Business Logic ==========

  /**
   * 피초대자 등록 (가입 시)
   */
  activate(refereeId: UserId, discountValidityHours: number): void {
    if (this._status !== ReferralStatus.PENDING) {
      throw new Error('이미 활성화된 레퍼럴입니다')
    }

    this._refereeId = refereeId
    this._status = ReferralStatus.ACTIVE
    this._activatedAt = new Date()
    this._expiresAt = new Date(Date.now() + discountValidityHours * 60 * 60 * 1000)
  }

  /**
   * 첫 구매 완료 (포인트 지급)
   */
  complete(
    purchaseId: string,
    discountAmount: number,
    pointsGranted: number,
    pointTxId: string
  ): void {
    if (this._status !== ReferralStatus.ACTIVE) {
      throw new Error('활성 상태의 레퍼럴만 완료할 수 있습니다')
    }

    this._firstPurchaseId = purchaseId
    this._discountAmountApplied = discountAmount
    this._inviterPointsGranted = pointsGranted
    this._inviterPointTxId = pointTxId
    this._status = ReferralStatus.COMPLETED
    this._completedAt = new Date()
  }

  /**
   * 만료 처리
   */
  expire(): void {
    if (this._status !== ReferralStatus.ACTIVE) {
      throw new Error('활성 상태의 레퍼럴만 만료시킬 수 있습니다')
    }

    this._status = ReferralStatus.EXPIRED
  }

  /**
   * 할인 만료 여부
   */
  isExpired(): boolean {
    if (this._status === ReferralStatus.EXPIRED) return true
    if (this._expiresAt && new Date() > this._expiresAt) return true
    return false
  }

  /**
   * 할인 사용 가능 여부
   */
  canUseDiscount(): boolean {
    return this._status === ReferralStatus.ACTIVE && !this.isExpired()
  }

  /**
   * 자기 자신 초대인지 확인
   */
  isSelfReferral(userId: UserId): boolean {
    return this._referrerId.equals(userId)
  }

  // ========== Persistence ==========

  toPersistence(): ReferralRow {
    return {
      id: this._id,
      referrer_id: this._referrerId.value,
      referral_code: this._referralCode.value,
      referee_id: this._refereeId?.value ?? null,
      status: this._status,
      inviter_points_granted: this._inviterPointsGranted,
      inviter_point_tx_id: this._inviterPointTxId,
      first_purchase_id: this._firstPurchaseId,
      discount_amount_applied: this._discountAmountApplied,
      created_at: this._createdAt.toISOString(),
      activated_at: this._activatedAt?.toISOString() ?? null,
      completed_at: this._completedAt?.toISOString() ?? null,
      expires_at: this._expiresAt?.toISOString() ?? null,
    }
  }

  // ========== Comparison ==========

  equals(other: Referral): boolean {
    if (!(other instanceof Referral)) return false
    return this._id === other._id
  }
}
