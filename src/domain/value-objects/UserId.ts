/**
 * UserId Value Object
 *
 * 사용자 ID를 나타내는 불변 값 객체
 * - UUID 형식 검증
 * - 불변성 보장
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors'
import { Guard } from '@/shared/guard'

export class UserId {
  private constructor(private readonly _value: string) {
    Object.freeze(this)
  }

  /**
   * UserId 생성 팩토리 메서드 (검증 포함)
   * @param value UUID 형식의 문자열
   */
  static create(value: string): Result<UserId, ValidationError> {
    const guardResult = Guard.isValidUUID(value)
    if (guardResult.isErr()) {
      return Result.err(guardResult.getError())
    }
    // 소문자로 정규화
    return Result.ok(new UserId(value.toLowerCase()))
  }

  /**
   * 신뢰할 수 있는 소스에서 UserId 생성 (검증 생략)
   * 데이터베이스에서 읽어온 값 등 이미 검증된 값에 사용
   *
   * ⚠️ 주의: 이 메서드는 검증을 수행하지 않습니다.
   * 검증되지 않은 입력에는 반드시 create()를 사용하세요.
   *
   * @param value UUID 형식의 문자열 (이미 검증된 값)
   * @deprecated fromTrustedSource() 사용 권장
   */
  static fromString(value: string): UserId {
    return new UserId(value.toLowerCase())
  }

  /**
   * 신뢰할 수 있는 소스에서 UserId 생성 (검증 생략)
   * 데이터베이스, Supabase Auth 등 이미 검증된 시스템에서 온 값에 사용
   *
   * @example
   * ```ts
   * // ✅ Good: DB에서 읽어온 값
   * const userId = UserId.fromTrustedSource(dbRow.user_id)
   *
   * // ✅ Good: Supabase Auth에서 온 값
   * const userId = UserId.fromTrustedSource(session.user.id)
   *
   * // ❌ Bad: 사용자 입력
   * const userId = UserId.fromTrustedSource(req.body.userId) // create() 사용!
   * ```
   *
   * @param value UUID 형식의 문자열 (이미 검증된 값)
   */
  static fromTrustedSource(value: string): UserId {
    return new UserId(value.toLowerCase())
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
  equals(other: UserId): boolean {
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
