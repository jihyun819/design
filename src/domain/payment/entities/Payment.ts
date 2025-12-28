/**
 * Payment Entity
 *
 * 결제 엔티티 - 결제의 전체 생명주기 관리
 * - 생성 (PENDING)
 * - 확정 (COMPLETED)
 * - 실패 (FAILED)
 * - 환불 (CANCELLED)
 */

import { Result } from '@/shared/result'
import { ValidationError, BusinessRuleError } from '@/domain/errors'
import { Guard } from '@/shared/guard'
import { Money, UserId } from '@/domain/value-objects'
import { PaymentId, OrderId, PaymentStatus, PaymentStatusValue } from '../value-objects'
import { PaymentAlreadyCompletedError, PaymentNotRefundableError } from '../errors/PaymentError'

/**
 * 결제 생성 속성
 */
export interface CreatePaymentProps {
  id?: PaymentId
  userId: UserId
  orderId: OrderId
  amount: Money
  categoryId: string
}

/**
 * 데이터베이스 행 타입
 */
export interface PaymentRow {
  id: string
  user_id: string
  order_id: string
  amount: number
  status: string
  category_id: string
  payment_key: string | null
  toss_response: Record<string, unknown> | null
  approved_at: string | null
  created_at: string
}

/**
 * 토스 결제 응답 타입 (간소화)
 */
export interface TossPaymentResponse {
  status: string
  approvedAt?: string
  message?: string
  [key: string]: unknown
}

export class Payment {
  private _status: PaymentStatus
  private _paymentKey?: string
  private _tossResponse?: TossPaymentResponse
  private _approvedAt?: Date

  private constructor(
    private readonly _id: PaymentId,
    private readonly _userId: UserId,
    private readonly _orderId: OrderId,
    private readonly _amount: Money,
    private readonly _categoryId: string,
    status: PaymentStatus,
    paymentKey?: string,
    tossResponse?: TossPaymentResponse,
    approvedAt?: Date
  ) {
    this._status = status
    this._paymentKey = paymentKey
    this._tossResponse = tossResponse
    this._approvedAt = approvedAt
  }

  /**
   * 결제 생성 팩토리 메서드
   */
  static create(props: CreatePaymentProps): Result<Payment, ValidationError> {
    // 금액 검증: 0보다 커야 함
    const amountGuard = Guard.isPositive(props.amount.amount, '결제 금액')
    if (amountGuard.isErr()) {
      return Result.err(amountGuard.getError())
    }

    const id = props.id ?? PaymentId.generate()
    const status = PaymentStatus.pending()

    return Result.ok(
      new Payment(
        id,
        props.userId,
        props.orderId,
        props.amount,
        props.categoryId,
        status
      )
    )
  }

  /**
   * 데이터베이스 행에서 Payment 복원
   *
   * ⚠️ 이 메서드는 DB에서 읽어온 값이 유효하다고 가정합니다.
   * DB 데이터가 손상되었거나 스키마 변경 시 런타임 에러 발생 가능합니다.
   *
   * @throws Error - DB 데이터가 유효하지 않은 경우
   */
  static fromPersistence(row: PaymentRow): Payment {
    const id = PaymentId.fromTrustedSource(row.id)
    const userId = UserId.fromTrustedSource(row.user_id)
    const orderId = OrderId.fromTrustedSource(row.order_id)

    // DB에서 읽어온 값은 이미 검증된 것으로 간주
    // Money.fromTrustedSource 사용 (검증 생략)
    const amount = Money.fromTrustedSource(row.amount)

    // PaymentStatus는 fromString으로 검증하되, 실패 시 명시적 에러
    const statusResult = PaymentStatus.fromString(row.status)
    if (statusResult.isErr()) {
      throw new Error(
        `Invalid payment status in DB: ${row.status} (payment_id: ${row.id})`
      )
    }
    const status = statusResult.getValue()

    const approvedAt = row.approved_at ? new Date(row.approved_at) : undefined
    const tossResponse = row.toss_response as TossPaymentResponse | undefined

    return new Payment(
      id,
      userId,
      orderId,
      amount,
      row.category_id,
      status,
      row.payment_key ?? undefined,
      tossResponse,
      approvedAt
    )
  }

  // Getters
  get id(): PaymentId {
    return this._id
  }

  get userId(): UserId {
    return this._userId
  }

  get orderId(): OrderId {
    return this._orderId
  }

  get amount(): Money {
    return this._amount
  }

  get categoryId(): string {
    return this._categoryId
  }

  get status(): PaymentStatus {
    return this._status
  }

  get paymentKey(): string | undefined {
    return this._paymentKey
  }

  get tossResponse(): TossPaymentResponse | undefined {
    return this._tossResponse
  }

  get approvedAt(): Date | undefined {
    return this._approvedAt
  }

  /**
   * 결제 확정
   */
  confirm(paymentKey: string, tossResponse: TossPaymentResponse): Result<void, BusinessRuleError> {
    if (!this.canConfirm()) {
      return Result.err(new PaymentAlreadyCompletedError(this._id.value))
    }

    const transitionResult = this._status.transitionTo(PaymentStatusValue.COMPLETED)
    if (transitionResult.isErr()) {
      return Result.err(transitionResult.getError())
    }

    this._status = transitionResult.getValue()
    this._paymentKey = paymentKey
    this._tossResponse = tossResponse
    this._approvedAt = tossResponse.approvedAt
      ? new Date(tossResponse.approvedAt)
      : new Date()

    return Result.ok(undefined)
  }

  /**
   * 결제 실패 처리
   */
  markFailed(tossResponse: TossPaymentResponse): Result<void, BusinessRuleError> {
    const transitionResult = this._status.transitionTo(PaymentStatusValue.FAILED)
    if (transitionResult.isErr()) {
      return Result.err(transitionResult.getError())
    }

    this._status = transitionResult.getValue()
    this._tossResponse = tossResponse

    return Result.ok(undefined)
  }

  /**
   * 환불 처리
   */
  refund(): Result<void, BusinessRuleError> {
    if (!this.canRefund()) {
      return Result.err(
        new PaymentNotRefundableError(
          this._id.value,
          this._status.isCompleted() ? 'unknown' : `현재 상태: ${this._status.value}`
        )
      )
    }

    const transitionResult = this._status.transitionTo(PaymentStatusValue.CANCELLED)
    if (transitionResult.isErr()) {
      return Result.err(transitionResult.getError())
    }

    this._status = transitionResult.getValue()

    return Result.ok(undefined)
  }

  /**
   * 결제 확정 가능 여부
   */
  canConfirm(): boolean {
    return this._status.isPending()
  }

  /**
   * 환불 가능 여부
   */
  canRefund(): boolean {
    return this._status.isCompleted()
  }

  /**
   * 환불 가능 금액
   */
  getRefundableAmount(): Money {
    if (!this.canRefund()) {
      return Money.zero()
    }
    return this._amount
  }

  /**
   * 데이터베이스 행으로 변환
   */
  toPersistence(): PaymentRow {
    return {
      id: this._id.value,
      user_id: this._userId.value,
      order_id: this._orderId.value,
      amount: this._amount.amount,
      status: this._status.value,
      category_id: this._categoryId,
      payment_key: this._paymentKey ?? null,
      toss_response: this._tossResponse ?? null,
      approved_at: this._approvedAt?.toISOString() ?? null,
      created_at: new Date().toISOString(),
    }
  }
}
