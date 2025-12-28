/**
 * GiftExchange Entity
 *
 * 기프트 교환 엔티티 - 교환의 전체 생명주기 관리
 * - 생성 (PENDING)
 * - 처리 중 (PROCESSING)
 * - 완료 (COMPLETED)
 * - 실패 (FAILED)
 */

import { Result } from '@/shared/result'
import { ValidationError, BusinessRuleError } from '@/domain/errors'
import { Guard } from '@/shared/guard'
import { UserId, PhoneNumber } from '@/domain/value-objects'
import { ExchangeId, ExchangeStatus, ExchangeStatusValue, PointCost, GoodsCode } from '../value-objects'

/**
 * 기프트 교환 생성 속성
 */
export interface CreateGiftExchangeProps {
  id?: ExchangeId
  userId: UserId
  goodsCode: GoodsCode
  goodsName: string
  pointCost: PointCost
  phoneNumber: PhoneNumber
  goodsImgB?: string // 상품 이미지 URL (교환 시점 스냅샷)
  goodsComName?: string // 브랜드명 (교환 시점 스냅샷)
}

/**
 * 데이터베이스 행 타입
 */
export interface GiftExchangeRow {
  id: string
  user_id: string
  point_transaction_id: string | null
  goods_code: string
  goods_name: string
  point_cost: number
  phone_number: string
  status: string
  giftishow_response: Record<string, unknown> | null
  error_message: string | null
  completed_at: string | null
  created_at: string
  goods_img_b: string | null // 상품 이미지 URL
  goods_com_name: string | null // 브랜드명
}

/**
 * 기프티쇼 API 응답 타입
 */
export interface GiftishowResponse {
  orderNo: string
  pinNo?: string
  [key: string]: unknown
}

export class GiftExchange {
  private _status: ExchangeStatus
  private _pointTransactionId: string | null = null
  private _giftishowResponse: GiftishowResponse | null = null
  private _errorMessage: string | null = null
  private _completedAt: Date | null = null

  private constructor(
    private readonly _id: ExchangeId,
    private readonly _userId: UserId,
    private readonly _goodsCode: GoodsCode,
    private readonly _goodsName: string,
    private readonly _pointCost: PointCost,
    private readonly _phoneNumber: PhoneNumber,
    private readonly _goodsImgB: string | null,
    private readonly _goodsComName: string | null,
    status: ExchangeStatus,
    pointTransactionId: string | null = null,
    giftishowResponse: GiftishowResponse | null = null,
    errorMessage: string | null = null,
    completedAt: Date | null = null
  ) {
    this._status = status
    this._pointTransactionId = pointTransactionId
    this._giftishowResponse = giftishowResponse
    this._errorMessage = errorMessage
    this._completedAt = completedAt
  }

  /**
   * 기프트 교환 생성 팩토리 메서드
   */
  static create(props: CreateGiftExchangeProps): Result<GiftExchange, ValidationError> {
    // 상품명 검증
    const nameGuard = Guard.againstEmpty(props.goodsName, '상품명')
    if (nameGuard.isErr()) {
      return Result.err(nameGuard.getError())
    }

    const id = props.id ?? ExchangeId.generate()
    const status = ExchangeStatus.pending()

    return Result.ok(
      new GiftExchange(
        id,
        props.userId,
        props.goodsCode,
        props.goodsName.trim(),
        props.pointCost,
        props.phoneNumber,
        props.goodsImgB ?? null,
        props.goodsComName ?? null,
        status
      )
    )
  }

  /**
   * 데이터베이스 행에서 GiftExchange 복원
   *
   * @throws Error - DB 데이터가 유효하지 않은 경우
   */
  static fromPersistence(row: GiftExchangeRow): GiftExchange {
    const id = ExchangeId.fromTrustedSource(row.id)
    const userId = UserId.fromTrustedSource(row.user_id)
    const goodsCode = GoodsCode.fromTrustedSource(row.goods_code)
    const pointCost = PointCost.fromTrustedSource(row.point_cost)
    const phoneNumber = PhoneNumber.fromTrustedSource(row.phone_number)

    // ExchangeStatus 검증
    const statusResult = ExchangeStatus.fromString(row.status)
    if (statusResult.isErr()) {
      throw new Error(
        `Invalid exchange status in DB: ${row.status} (exchange_id: ${row.id})`
      )
    }
    const status = statusResult.getValue()

    const completedAt = row.completed_at ? new Date(row.completed_at) : null
    const giftishowResponse = row.giftishow_response as GiftishowResponse | null

    return new GiftExchange(
      id,
      userId,
      goodsCode,
      row.goods_name,
      pointCost,
      phoneNumber,
      row.goods_img_b,
      row.goods_com_name,
      status,
      row.point_transaction_id,
      giftishowResponse,
      row.error_message,
      completedAt
    )
  }

  // Getters
  get id(): ExchangeId {
    return this._id
  }

  get userId(): UserId {
    return this._userId
  }

  get goodsCode(): GoodsCode {
    return this._goodsCode
  }

  get goodsName(): string {
    return this._goodsName
  }

  get pointCost(): PointCost {
    return this._pointCost
  }

  get phoneNumber(): PhoneNumber {
    return this._phoneNumber
  }

  get status(): ExchangeStatus {
    return this._status
  }

  get pointTransactionId(): string | null {
    return this._pointTransactionId
  }

  get giftishowResponse(): GiftishowResponse | null {
    return this._giftishowResponse
  }

  get errorMessage(): string | null {
    return this._errorMessage
  }

  get completedAt(): Date | null {
    return this._completedAt
  }

  get goodsImgB(): string | null {
    return this._goodsImgB
  }

  get goodsComName(): string | null {
    return this._goodsComName
  }

  /**
   * 처리 시작 (PENDING -> PROCESSING)
   */
  startProcessing(pointTransactionId: string): Result<void, BusinessRuleError> {
    const transitionResult = this._status.transitionTo(ExchangeStatusValue.PROCESSING)
    if (transitionResult.isErr()) {
      return Result.err(transitionResult.getError())
    }

    this._status = transitionResult.getValue()
    this._pointTransactionId = pointTransactionId

    return Result.ok(undefined)
  }

  /**
   * 완료 처리 (PROCESSING -> COMPLETED)
   */
  complete(giftishowResponse: GiftishowResponse): Result<void, BusinessRuleError> {
    const transitionResult = this._status.transitionTo(ExchangeStatusValue.COMPLETED)
    if (transitionResult.isErr()) {
      return Result.err(transitionResult.getError())
    }

    this._status = transitionResult.getValue()
    this._giftishowResponse = giftishowResponse
    this._completedAt = new Date()

    return Result.ok(undefined)
  }

  /**
   * 실패 처리 (PROCESSING -> FAILED)
   */
  fail(errorMessage: string): Result<void, BusinessRuleError> {
    const transitionResult = this._status.transitionTo(ExchangeStatusValue.FAILED)
    if (transitionResult.isErr()) {
      return Result.err(transitionResult.getError())
    }

    this._status = transitionResult.getValue()
    this._errorMessage = errorMessage

    return Result.ok(undefined)
  }

  /**
   * 재시도 (FAILED -> PROCESSING)
   * 재시도는 FAILED 상태에서만 가능
   */
  retry(): Result<void, BusinessRuleError> {
    // 명시적으로 FAILED 상태에서만 재시도 허용
    if (!this._status.isFailed()) {
      return Result.err(
        BusinessRuleError.violation(
          'RetryPolicy',
          '실패한 교환만 재시도할 수 있습니다'
        )
      )
    }

    const transitionResult = this._status.transitionTo(ExchangeStatusValue.PROCESSING)
    if (transitionResult.isErr()) {
      return Result.err(transitionResult.getError())
    }

    this._status = transitionResult.getValue()
    this._errorMessage = null // 에러 메시지 초기화

    return Result.ok(undefined)
  }

  /**
   * 재시도 가능 여부
   */
  canRetry(): boolean {
    return this._status.canRetry()
  }

  /**
   * 완료 여부
   */
  isComplete(): boolean {
    return this._status.isCompleted()
  }

  /**
   * 데이터베이스 행으로 변환
   */
  toPersistence(): GiftExchangeRow {
    return {
      id: this._id.value,
      user_id: this._userId.value,
      point_transaction_id: this._pointTransactionId,
      goods_code: this._goodsCode.value,
      goods_name: this._goodsName,
      point_cost: this._pointCost.value,
      phone_number: this._phoneNumber.value,
      status: this._status.value,
      giftishow_response: this._giftishowResponse,
      error_message: this._errorMessage,
      completed_at: this._completedAt?.toISOString() ?? null,
      created_at: new Date().toISOString(),
      goods_img_b: this._goodsImgB,
      goods_com_name: this._goodsComName,
    }
  }
}
