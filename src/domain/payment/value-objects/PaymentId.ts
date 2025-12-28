/**
 * PaymentId Value Object
 *
 * 결제 ID를 나타내는 불변 값 객체
 * - UUID 형식 검증
 * - 불변성 보장
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors'
import { Guard } from '@/shared/guard'

export class PaymentId {
  private constructor(private readonly _value: string) {
    Object.freeze(this)
  }

  /**
   * PaymentId 생성 팩토리 메서드 (검증 포함)
   * @param value UUID 형식의 문자열
   */
  static create(value: string): Result<PaymentId, ValidationError> {
    const guardResult = Guard.isValidUUID(value)
    if (guardResult.isErr()) {
      return Result.err(guardResult.getError())
    }
    // 소문자로 정규화
    return Result.ok(new PaymentId(value.toLowerCase()))
  }

  /**
   * 새로운 PaymentId 생성 (UUID v4)
   */
  static generate(): PaymentId {
    const uuid = crypto.randomUUID()
    return new PaymentId(uuid.toLowerCase())
  }

  /**
   * 신뢰할 수 있는 소스에서 PaymentId 생성 (검증 생략)
   * 데이터베이스에서 읽어온 값 등 이미 검증된 값에 사용
   *
   * @example
   * ```ts
   * // OK: DB에서 읽어온 값
   * const paymentId = PaymentId.fromTrustedSource(dbRow.id)
   *
   * // NG: 사용자 입력 - create() 사용!
   * const paymentId = PaymentId.fromTrustedSource(req.body.paymentId)
   * ```
   *
   * @param value UUID 형식의 문자열 (이미 검증된 값)
   */
  static fromTrustedSource(value: string): PaymentId {
    return new PaymentId(value.toLowerCase())
  }

  /**
   * ID 값
   */
  get value(): string {
    return this._value
  }

  /**
   * 동등성 비교
   */
  equals(other: PaymentId): boolean {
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
