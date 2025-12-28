/**
 * Points Domain Errors
 *
 * 포인트 도메인 전용 에러 클래스
 */

import { BusinessRuleError, NotFoundError, DomainError } from '@/domain/errors/DomainError'

/**
 * 포인트 부족 에러
 */
export class InsufficientPointsError extends BusinessRuleError {
  override readonly code = 'INSUFFICIENT_POINTS'

  constructor(
    public readonly available: number,
    public readonly required: number
  ) {
    super(`포인트가 부족합니다. 보유: ${available.toLocaleString()}P, 필요: ${required.toLocaleString()}P`)
  }

  /**
   * 부족분 계산
   */
  get shortfall(): number {
    return this.required - this.available
  }

  /**
   * JSON 변환
   */
  override toJSON() {
    return {
      ...super.toJSON(),
      available: this.available,
      required: this.required,
      shortfall: this.shortfall,
    }
  }
}

/**
 * 트랜잭션 미발견 에러
 */
export class TransactionNotFoundError extends NotFoundError {
  override readonly code = 'TRANSACTION_NOT_FOUND'

  constructor(transactionId: string) {
    super(`트랜잭션을 찾을 수 없습니다: ${transactionId}`, 'PointTransaction', transactionId)
  }

  static byId(id: string): TransactionNotFoundError {
    return new TransactionNotFoundError(id)
  }
}

/**
 * 중복 트랜잭션 에러
 */
export class DuplicateTransactionError extends BusinessRuleError {
  override readonly code = 'DUPLICATE_TRANSACTION'

  constructor(
    public readonly referenceType: string,
    public readonly referenceId: string
  ) {
    super(`이미 처리된 트랜잭션입니다: ${referenceType}/${referenceId}`)
  }
}

/**
 * 포인트 정책 위반 에러
 */
export class PointPolicyViolationError extends BusinessRuleError {
  override readonly code = 'POINT_POLICY_VIOLATION'

  constructor(
    message: string,
    public readonly policyName?: string
  ) {
    super(message)
  }

  static dailyLimitExceeded(limit: number): PointPolicyViolationError {
    return new PointPolicyViolationError(
      `일일 적립 한도를 초과했습니다: ${limit.toLocaleString()}P`,
      'DAILY_LIMIT'
    )
  }

  static monthlyLimitExceeded(limit: number): PointPolicyViolationError {
    return new PointPolicyViolationError(
      `월간 적립 한도를 초과했습니다: ${limit.toLocaleString()}P`,
      'MONTHLY_LIMIT'
    )
  }

  static minimumBalance(minimum: number): PointPolicyViolationError {
    return new PointPolicyViolationError(
      `최소 잔액 이하로 차감할 수 없습니다: ${minimum.toLocaleString()}P`,
      'MINIMUM_BALANCE'
    )
  }

  static invalidAmount(reason: string): PointPolicyViolationError {
    return new PointPolicyViolationError(`유효하지 않은 금액: ${reason}`, 'INVALID_AMOUNT')
  }
}

/**
 * 포인트 서비스 에러 (인프라 레벨)
 */
export class PointServiceError extends DomainError {
  readonly code = 'POINT_SERVICE_ERROR'

  constructor(
    message: string,
    public readonly originalError?: Error
  ) {
    super(message)
  }

  static databaseError(details?: string): PointServiceError {
    return new PointServiceError(`데이터베이스 오류가 발생했습니다${details ? `: ${details}` : ''}`)
  }

  static concurrencyError(): PointServiceError {
    return new PointServiceError('동시 요청으로 인한 충돌이 발생했습니다. 다시 시도해주세요.')
  }
}
