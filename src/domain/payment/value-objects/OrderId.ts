/**
 * OrderId Value Object
 *
 * 주문 ID를 나타내는 불변 값 객체
 * - 형식: ORDER_{timestamp}_{random}
 * - 토스페이먼츠 규격 준수 (최대 64자, 영숫자와 -_만 허용)
 * - 불변성 보장
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors'

/**
 * OrderId 형식 정규식
 * ORDER_로 시작, 13자리 타임스탬프, 랜덤 문자열
 */
const ORDER_ID_PATTERN = /^ORDER_\d{13}_[a-zA-Z0-9_-]+$/

/**
 * 토스페이먼츠 orderId 최대 길이
 */
const MAX_LENGTH = 64

export class OrderId {
  private constructor(private readonly _value: string) {
    Object.freeze(this)
  }

  /**
   * OrderId 생성 팩토리 메서드 (검증 포함)
   * @param value ORDER_{timestamp}_{random} 형식의 문자열
   */
  static create(value: string): Result<OrderId, ValidationError> {
    // 빈 문자열 검사
    if (!value || value.trim().length === 0) {
      return Result.err(ValidationError.required('주문 ID'))
    }

    // 길이 검사 (토스페이먼츠 제한)
    if (value.length > MAX_LENGTH) {
      return Result.err(
        ValidationError.invalidField('주문 ID', `최대 ${MAX_LENGTH}자까지 허용됩니다`)
      )
    }

    // 형식 검사
    if (!ORDER_ID_PATTERN.test(value)) {
      return Result.err(
        ValidationError.invalidFormat('주문 ID', 'ORDER_{timestamp}_{random}')
      )
    }

    return Result.ok(new OrderId(value))
  }

  /**
   * 새로운 OrderId 생성
   */
  static generate(): OrderId {
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(2, 10) // 8자리 랜덤
    const orderId = `ORDER_${timestamp}_${random}`
    return new OrderId(orderId)
  }

  /**
   * 신뢰할 수 있는 소스에서 OrderId 생성 (검증 생략)
   * 데이터베이스에서 읽어온 값 등 이미 검증된 값에 사용
   *
   * @param value ORDER ID 문자열 (이미 검증된 값)
   */
  static fromTrustedSource(value: string): OrderId {
    return new OrderId(value)
  }

  /**
   * ID 값
   */
  get value(): string {
    return this._value
  }

  /**
   * 타임스탬프 추출
   */
  getTimestamp(): number {
    const parts = this._value.split('_')
    return parseInt(parts[1], 10)
  }

  /**
   * 동등성 비교
   */
  equals(other: OrderId): boolean {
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
