/**
 * PointAmount Value Object
 *
 * 포인트 금액을 나타내는 불변 값 객체
 * - 양수: 적립
 * - 음수: 차감
 * - 정수만 허용
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors/DomainError'

export class PointAmount {
  private constructor(private readonly _value: number) {
    Object.freeze(this)
  }

  /**
   * 포인트 금액 생성 (검증 포함)
   */
  static create(value: number): Result<PointAmount, ValidationError> {
    if (value === null || value === undefined) {
      return Result.err(ValidationError.required('포인트 금액'))
    }

    if (!Number.isFinite(value)) {
      return Result.err(ValidationError.invalidField('포인트 금액', '유효한 숫자가 아닙니다'))
    }

    if (!Number.isInteger(value)) {
      return Result.err(ValidationError.invalidField('포인트 금액', '정수만 허용됩니다'))
    }

    return Result.ok(new PointAmount(value))
  }

  /**
   * 양수 포인트 생성 (적립용)
   */
  static createPositive(value: number): Result<PointAmount, ValidationError> {
    const result = PointAmount.create(value)
    if (result.isErr()) return result

    if (value <= 0) {
      return Result.err(ValidationError.invalidField('포인트 금액', '양수여야 합니다'))
    }

    return result
  }

  /**
   * 음수 포인트 생성 (차감용)
   */
  static createNegative(value: number): Result<PointAmount, ValidationError> {
    const result = PointAmount.create(value)
    if (result.isErr()) return result

    if (value >= 0) {
      return Result.err(ValidationError.invalidField('포인트 금액', '음수여야 합니다'))
    }

    return result
  }

  /**
   * 신뢰할 수 있는 소스에서 생성 (DB 조회 등)
   */
  static fromTrustedSource(value: number): PointAmount {
    return new PointAmount(value)
  }

  /**
   * 값 반환
   */
  get value(): number {
    return this._value
  }

  /**
   * 절대값 반환
   */
  get absoluteValue(): number {
    return Math.abs(this._value)
  }

  /**
   * 양수 여부
   */
  isPositive(): boolean {
    return this._value > 0
  }

  /**
   * 음수 여부
   */
  isNegative(): boolean {
    return this._value < 0
  }

  /**
   * 0 여부
   */
  isZero(): boolean {
    return this._value === 0
  }

  /**
   * 두 금액 합산
   */
  add(other: PointAmount): PointAmount {
    return new PointAmount(this._value + other._value)
  }

  /**
   * 두 금액 차감
   */
  subtract(other: PointAmount): PointAmount {
    return new PointAmount(this._value - other._value)
  }

  /**
   * 부호 반전 (적립 ↔ 차감)
   */
  negate(): PointAmount {
    return new PointAmount(-this._value)
  }

  /**
   * 비교: 더 큰지
   */
  isGreaterThan(other: PointAmount): boolean {
    return this._value > other._value
  }

  /**
   * 비교: 더 크거나 같은지
   */
  isGreaterThanOrEqual(other: PointAmount): boolean {
    return this._value >= other._value
  }

  /**
   * 비교: 더 작은지
   */
  isLessThan(other: PointAmount): boolean {
    return this._value < other._value
  }

  /**
   * 동등성 비교
   */
  equals(other: PointAmount): boolean {
    if (!(other instanceof PointAmount)) return false
    return this._value === other._value
  }

  /**
   * 포맷팅된 문자열 반환
   */
  format(): string {
    const sign = this._value >= 0 ? '+' : ''
    return `${sign}${this._value.toLocaleString()}P`
  }

  /**
   * 문자열 변환
   */
  toString(): string {
    return `${this._value}P`
  }
}
