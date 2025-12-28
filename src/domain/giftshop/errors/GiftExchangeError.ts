/**
 * GiftExchange Domain Errors
 *
 * 기프트 교환 도메인 전용 에러 클래스들
 * - ExchangeNotFoundError: 교환 내역을 찾을 수 없음
 * - InsufficientPointsError: 포인트 부족
 * - SecurityBlockedError: 보안 정책에 의해 차단됨
 * - InvalidStatusTransitionError: 잘못된 상태 전이
 * - GiftishowApiError: 기프티쇼 API 오류
 */

import { NotFoundError, BusinessRuleError, InfrastructureError } from '@/domain/errors'

/**
 * 교환 내역을 찾을 수 없음
 */
export class ExchangeNotFoundError extends NotFoundError {
  override readonly code = 'EXCHANGE_NOT_FOUND'

  constructor(exchangeId: string) {
    super(`교환 내역을 찾을 수 없습니다: ${exchangeId}`, 'GiftExchange', exchangeId)
  }
}

/**
 * 포인트 부족
 */
export class InsufficientPointsError extends BusinessRuleError {
  override readonly code = 'INSUFFICIENT_POINTS'
  readonly available: number
  readonly required: number

  constructor(available: number, required: number) {
    super(
      `포인트가 부족합니다. 보유: ${available.toLocaleString()}P, 필요: ${required.toLocaleString()}P`,
      'PointBalance'
    )
    this.available = available
    this.required = required
  }

  /**
   * 부족한 포인트
   */
  get shortfall(): number {
    return this.required - this.available
  }
}

/**
 * 보안 정책에 의해 차단됨
 */
export class SecurityBlockedError extends BusinessRuleError {
  override readonly code = 'SECURITY_BLOCKED'
  readonly reason: string

  constructor(reason: string) {
    super(`보안 정책에 의해 차단되었습니다: ${reason}`, 'SecurityPolicy')
    this.reason = reason
  }
}

/**
 * 잘못된 상태 전이
 */
export class InvalidStatusTransitionError extends BusinessRuleError {
  override readonly code = 'INVALID_STATUS_TRANSITION'
  readonly currentStatus: string
  readonly attemptedStatus: string

  constructor(currentStatus: string, attemptedStatus: string) {
    super(
      `잘못된 상태 전이입니다: ${currentStatus}에서 ${attemptedStatus}(으)로 변경할 수 없습니다`,
      'ExchangeStatusTransition'
    )
    this.currentStatus = currentStatus
    this.attemptedStatus = attemptedStatus
  }
}

/**
 * 기프티쇼 API 오류
 */
export class GiftishowApiError extends InfrastructureError {
  override readonly code = 'GIFTISHOW_API_ERROR'
  readonly apiErrorCode?: string

  constructor(message: string, apiErrorCode?: string, originalError?: Error) {
    super(message, originalError)
    this.apiErrorCode = apiErrorCode
  }

  /**
   * 일반 Error에서 GiftishowApiError 생성
   */
  static fromError(error: Error, context: string): GiftishowApiError {
    return new GiftishowApiError(`${context}: ${error.message}`, undefined, error)
  }

  /**
   * 네트워크 오류 생성
   */
  static networkError(details?: string): GiftishowApiError {
    return new GiftishowApiError(
      `기프티쇼 API 네트워크 오류가 발생했습니다${details ? `: ${details}` : ''}`
    )
  }

  /**
   * 타임아웃 오류 생성
   */
  static timeout(timeoutMs?: number): GiftishowApiError {
    const timeoutInfo = timeoutMs ? ` (${timeoutMs}ms)` : ''
    return new GiftishowApiError(`기프티쇼 API 요청 시간이 초과되었습니다${timeoutInfo}`)
  }
}
