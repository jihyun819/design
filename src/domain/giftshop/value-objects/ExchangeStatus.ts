/**
 * ExchangeStatus Value Object
 *
 * 기프트 교환 상태를 나타내는 불변 값 객체
 * - 상태 전이 규칙 포함
 * - 불변성 보장
 *
 * 상태 전이 규칙:
 * - PENDING -> PROCESSING (API 호출 시작)
 * - PROCESSING -> COMPLETED (성공)
 * - PROCESSING -> FAILED (실패)
 * - FAILED -> PROCESSING (재시도 가능)
 * - COMPLETED -> 최종 상태 (전이 불가)
 */

import { Result } from '@/shared/result'
import { ValidationError, BusinessRuleError } from '@/domain/errors'

/**
 * 교환 상태 값
 */
export enum ExchangeStatusValue {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

/**
 * 허용된 상태 전이 맵
 */
const ALLOWED_TRANSITIONS: Record<ExchangeStatusValue, ExchangeStatusValue[]> = {
  [ExchangeStatusValue.PENDING]: [ExchangeStatusValue.PROCESSING],
  [ExchangeStatusValue.PROCESSING]: [ExchangeStatusValue.COMPLETED, ExchangeStatusValue.FAILED],
  [ExchangeStatusValue.COMPLETED]: [],
  [ExchangeStatusValue.FAILED]: [ExchangeStatusValue.PROCESSING], // 재시도 가능
}

export class ExchangeStatus {
  private constructor(private readonly _value: ExchangeStatusValue) {
    Object.freeze(this)
  }

  /**
   * ExchangeStatus 생성 팩토리 메서드
   * @param value ExchangeStatusValue enum 값
   */
  static create(value: ExchangeStatusValue): Result<ExchangeStatus, ValidationError> {
    return Result.ok(new ExchangeStatus(value))
  }

  /**
   * 문자열에서 ExchangeStatus 생성
   * @param value 상태 문자열 (대소문자 무관)
   */
  static fromString(value: string): Result<ExchangeStatus, ValidationError> {
    const normalized = value.toLowerCase()
    const validValues = Object.values(ExchangeStatusValue)

    if (!validValues.includes(normalized as ExchangeStatusValue)) {
      return Result.err(
        ValidationError.invalidField(
          '교환 상태',
          `유효한 값: ${validValues.join(', ')}`
        )
      )
    }

    return Result.ok(new ExchangeStatus(normalized as ExchangeStatusValue))
  }

  /**
   * PENDING 상태 생성 (편의 메서드)
   */
  static pending(): ExchangeStatus {
    return new ExchangeStatus(ExchangeStatusValue.PENDING)
  }

  /**
   * PROCESSING 상태 생성 (편의 메서드)
   */
  static processing(): ExchangeStatus {
    return new ExchangeStatus(ExchangeStatusValue.PROCESSING)
  }

  /**
   * COMPLETED 상태 생성 (편의 메서드)
   */
  static completed(): ExchangeStatus {
    return new ExchangeStatus(ExchangeStatusValue.COMPLETED)
  }

  /**
   * FAILED 상태 생성 (편의 메서드)
   */
  static failed(): ExchangeStatus {
    return new ExchangeStatus(ExchangeStatusValue.FAILED)
  }

  /**
   * 상태 값
   */
  get value(): ExchangeStatusValue {
    return this._value
  }

  /**
   * PENDING 상태인지 확인
   */
  isPending(): boolean {
    return this._value === ExchangeStatusValue.PENDING
  }

  /**
   * PROCESSING 상태인지 확인
   */
  isProcessing(): boolean {
    return this._value === ExchangeStatusValue.PROCESSING
  }

  /**
   * COMPLETED 상태인지 확인
   */
  isCompleted(): boolean {
    return this._value === ExchangeStatusValue.COMPLETED
  }

  /**
   * FAILED 상태인지 확인
   */
  isFailed(): boolean {
    return this._value === ExchangeStatusValue.FAILED
  }

  /**
   * 최종 상태인지 확인 (더 이상 전이 불가)
   * COMPLETED만 최종 상태 (FAILED는 재시도 가능)
   */
  isFinal(): boolean {
    return this._value === ExchangeStatusValue.COMPLETED
  }

  /**
   * 재시도 가능 여부
   * FAILED 상태에서만 재시도 가능
   */
  canRetry(): boolean {
    return this._value === ExchangeStatusValue.FAILED
  }

  /**
   * 해당 상태로 전이 가능한지 확인
   * @param newStatus 전이할 상태
   */
  canTransitionTo(newStatus: ExchangeStatusValue): boolean {
    return ALLOWED_TRANSITIONS[this._value].includes(newStatus)
  }

  /**
   * 상태 전이 (불변 - 새 ExchangeStatus 반환)
   * @param newStatus 전이할 상태
   */
  transitionTo(newStatus: ExchangeStatusValue): Result<ExchangeStatus, BusinessRuleError> {
    if (!this.canTransitionTo(newStatus)) {
      return Result.err(
        BusinessRuleError.violation(
          'ExchangeStatusTransition',
          `${this._value}에서 ${newStatus}(으)로 전이할 수 없습니다`
        )
      )
    }

    return Result.ok(new ExchangeStatus(newStatus))
  }

  /**
   * 동등성 비교
   */
  equals(other: ExchangeStatus): boolean {
    return this._value === other._value
  }

  /**
   * JSON 직렬화
   */
  toJSON(): string {
    return this._value
  }

  /**
   * 문자열 표현
   */
  toString(): string {
    return this._value
  }
}
