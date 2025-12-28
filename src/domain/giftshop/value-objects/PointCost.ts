/**
 * PointCost Value Object
 *
 * 포인트 비용을 나타내는 불변 값 객체
 * - 양의 정수만 허용
 * - 불변성 보장
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors'

export class PointCost {
  private constructor(private readonly _value: number) {
    Object.freeze(this)
  }

  /**
   * PointCost 생성 팩토리 메서드 (검증 포함)
   * @param value 양의 정수
   */
  static create(value: number): Result<PointCost, ValidationError> {
    // NaN 체크
    if (Number.isNaN(value)) {
      return Result.err(
        ValidationError.invalidField('포인트', '유효한 숫자여야 합니다')
      )
    }

    // Infinity 체크
    if (!Number.isFinite(value)) {
      return Result.err(
        ValidationError.invalidField('포인트', '유한한 숫자여야 합니다')
      )
    }

    // 정수 체크
    if (!Number.isInteger(value)) {
      return Result.err(
        ValidationError.invalidField('포인트', '정수여야 합니다')
      )
    }

    // 양수 체크
    if (value <= 0) {
      return Result.err(
        ValidationError.invalidField('포인트', '0보다 커야 합니다')
      )
    }

    return Result.ok(new PointCost(value))
  }

  /**
   * 신뢰할 수 있는 소스에서 PointCost 생성 (검증 생략)
   * 데이터베이스에서 읽어온 값 등 이미 검증된 값에 사용
   *
   * @param value 양의 정수 (이미 검증된 값)
   */
  static fromTrustedSource(value: number): PointCost {
    return new PointCost(value)
  }

  /**
   * 포인트 값
   */
  get value(): number {
    return this._value
  }

  /**
   * 동등성 비교
   */
  equals(other: PointCost): boolean {
    return this._value === other._value
  }

  /**
   * 크기 비교 - 더 큰지
   */
  isGreaterThan(other: PointCost): boolean {
    return this._value > other._value
  }

  /**
   * 크기 비교 - 더 작은지
   */
  isLessThan(other: PointCost): boolean {
    return this._value < other._value
  }

  /**
   * 크기 비교 - 크거나 같은지
   */
  isGreaterThanOrEqual(other: PointCost): boolean {
    return this._value >= other._value
  }

  /**
   * 크기 비교 - 작거나 같은지
   */
  isLessThanOrEqual(other: PointCost): boolean {
    return this._value <= other._value
  }

  /**
   * 포맷팅 (천단위 구분자 + 선택적 접미사)
   * @param suffix 접미사 (예: 'P', '포인트')
   */
  format(suffix?: string): string {
    const formatted = this._value.toLocaleString('ko-KR')
    return suffix ? `${formatted}${suffix}` : formatted
  }

  /**
   * 숫자로 변환
   */
  toNumber(): number {
    return this._value
  }

  /**
   * JSON 직렬화
   */
  toJSON(): number {
    return this._value
  }

  /**
   * 문자열 표현
   */
  toString(): string {
    return String(this._value)
  }
}
