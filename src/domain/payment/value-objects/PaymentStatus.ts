/**
 * PaymentStatus Value Object
 *
 * 결제 상태를 나타내는 불변 값 객체
 * - 상태 전이 규칙 포함
 * - 불변성 보장
 *
 * 상태 전이 규칙:
 * - PENDING -> COMPLETED (결제 성공)
 * - PENDING -> FAILED (결제 실패)
 * - COMPLETED -> CANCELLED (환불)
 * - FAILED, CANCELLED -> 최종 상태 (전이 불가)
 */

import { Result } from '@/shared/result'
import { ValidationError, BusinessRuleError } from '@/domain/errors'

/**
 * 결제 상태 값
 */
export enum PaymentStatusValue {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

/**
 * 허용된 상태 전이 맵
 */
const ALLOWED_TRANSITIONS: Record<PaymentStatusValue, PaymentStatusValue[]> = {
  [PaymentStatusValue.PENDING]: [PaymentStatusValue.COMPLETED, PaymentStatusValue.FAILED],
  [PaymentStatusValue.COMPLETED]: [PaymentStatusValue.CANCELLED],
  [PaymentStatusValue.FAILED]: [],
  [PaymentStatusValue.CANCELLED]: [],
}

export class PaymentStatus {
  private constructor(private readonly _value: PaymentStatusValue) {
    Object.freeze(this)
  }

  /**
   * PaymentStatus 생성 팩토리 메서드
   * @param value PaymentStatusValue enum 값
   */
  static create(value: PaymentStatusValue): Result<PaymentStatus, ValidationError> {
    return Result.ok(new PaymentStatus(value))
  }

  /**
   * 문자열에서 PaymentStatus 생성
   * @param value 상태 문자열 (대소문자 무관)
   */
  static fromString(value: string): Result<PaymentStatus, ValidationError> {
    const normalized = value.toLowerCase()
    const validValues = Object.values(PaymentStatusValue)

    if (!validValues.includes(normalized as PaymentStatusValue)) {
      return Result.err(
        ValidationError.invalidField(
          '결제 상태',
          `유효한 값: ${validValues.join(', ')}`
        )
      )
    }

    return Result.ok(new PaymentStatus(normalized as PaymentStatusValue))
  }

  /**
   * PENDING 상태 생성 (편의 메서드)
   */
  static pending(): PaymentStatus {
    return new PaymentStatus(PaymentStatusValue.PENDING)
  }

  /**
   * 상태 값
   */
  get value(): PaymentStatusValue {
    return this._value
  }

  /**
   * PENDING 상태인지 확인
   */
  isPending(): boolean {
    return this._value === PaymentStatusValue.PENDING
  }

  /**
   * COMPLETED 상태인지 확인
   */
  isCompleted(): boolean {
    return this._value === PaymentStatusValue.COMPLETED
  }

  /**
   * FAILED 상태인지 확인
   */
  isFailed(): boolean {
    return this._value === PaymentStatusValue.FAILED
  }

  /**
   * CANCELLED 상태인지 확인
   */
  isCancelled(): boolean {
    return this._value === PaymentStatusValue.CANCELLED
  }

  /**
   * 최종 상태인지 확인 (더 이상 전이 불가)
   *
   * ⚠️ 주의: COMPLETED는 최종 상태가 아닙니다!
   * - COMPLETED → CANCELLED (환불) 전이가 가능합니다.
   * - 진정한 최종 상태는 FAILED와 CANCELLED입니다.
   *
   * 이 메서드는 "더 이상 일반적인 결제 흐름이 진행되지 않는 상태"를 의미합니다.
   * PENDING → COMPLETED 또는 PENDING → FAILED 흐름이 종료되었음을 나타냅니다.
   */
  isFinal(): boolean {
    // COMPLETED도 포함: 일반적인 결제 흐름이 완료됨 (환불은 별도 흐름)
    return (
      this._value === PaymentStatusValue.COMPLETED ||
      this._value === PaymentStatusValue.FAILED ||
      this._value === PaymentStatusValue.CANCELLED
    )
  }

  /**
   * 진정한 최종 상태인지 확인 (어떤 전이도 불가)
   */
  isTerminal(): boolean {
    return (
      this._value === PaymentStatusValue.FAILED ||
      this._value === PaymentStatusValue.CANCELLED
    )
  }

  /**
   * 해당 상태로 전이 가능한지 확인
   * @param newStatus 전이할 상태
   */
  canTransitionTo(newStatus: PaymentStatusValue): boolean {
    return ALLOWED_TRANSITIONS[this._value].includes(newStatus)
  }

  /**
   * 상태 전이 (불변 - 새 PaymentStatus 반환)
   * @param newStatus 전이할 상태
   */
  transitionTo(newStatus: PaymentStatusValue): Result<PaymentStatus, BusinessRuleError> {
    if (!this.canTransitionTo(newStatus)) {
      return Result.err(
        BusinessRuleError.violation(
          'PaymentStatusTransition',
          `${this._value}에서 ${newStatus}(으)로 전이할 수 없습니다`
        )
      )
    }

    return Result.ok(new PaymentStatus(newStatus))
  }

  /**
   * 동등성 비교
   */
  equals(other: PaymentStatus): boolean {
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
