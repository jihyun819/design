/**
 * ExchangeId Value Object
 *
 * 기프트 교환 ID를 나타내는 불변 값 객체
 * - UUID 형식 검증
 * - 불변성 보장
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors'
import { Guard } from '@/shared/guard'

export class ExchangeId {
  private constructor(private readonly _value: string) {
    Object.freeze(this)
  }

  /**
   * ExchangeId 생성 팩토리 메서드 (검증 포함)
   * @param value UUID 형식의 문자열
   */
  static create(value: string): Result<ExchangeId, ValidationError> {
    const guardResult = Guard.isValidUUID(value)
    if (guardResult.isErr()) {
      return Result.err(guardResult.getError())
    }
    // 소문자로 정규화
    return Result.ok(new ExchangeId(value.toLowerCase()))
  }

  /**
   * 새로운 ExchangeId 생성 (UUID v4)
   */
  static generate(): ExchangeId {
    const uuid = crypto.randomUUID()
    return new ExchangeId(uuid.toLowerCase())
  }

  /**
   * 신뢰할 수 있는 소스에서 ExchangeId 생성 (검증 생략)
   * 데이터베이스에서 읽어온 값 등 이미 검증된 값에 사용
   *
   * @example
   * ```ts
   * // OK: DB에서 읽어온 값
   * const exchangeId = ExchangeId.fromTrustedSource(dbRow.id)
   *
   * // NG: 사용자 입력 - create() 사용!
   * const exchangeId = ExchangeId.fromTrustedSource(req.body.exchangeId)
   * ```
   *
   * @param value UUID 형식의 문자열 (이미 검증된 값)
   */
  static fromTrustedSource(value: string): ExchangeId {
    return new ExchangeId(value.toLowerCase())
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
  equals(other: ExchangeId): boolean {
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
