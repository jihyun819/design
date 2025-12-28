/**
 * Email Value Object
 *
 * 이메일 주소를 나타내는 불변 값 객체
 * - RFC 5322 간소화 형식 검증
 * - 소문자로 정규화
 * - 불변성 보장
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors'
import { Guard } from '@/shared/guard'

export class Email {
  private constructor(private readonly _value: string) {
    Object.freeze(this)
  }

  /**
   * Email 생성 팩토리 메서드
   * @param value 이메일 주소
   */
  static create(value: string): Result<Email, ValidationError> {
    // 공백 제거 및 소문자 변환
    const normalized = value.trim().toLowerCase()

    const guardResult = Guard.isValidEmail(normalized)
    if (guardResult.isErr()) {
      return Result.err(guardResult.getError())
    }

    return Result.ok(new Email(normalized))
  }

  /**
   * 이메일 주소 값
   */
  get value(): string {
    return this._value
  }

  /**
   * 도메인 부분 (@ 뒤)
   */
  get domain(): string {
    return this._value.split('@')[1]
  }

  /**
   * 로컬 부분 (@ 앞)
   */
  get localPart(): string {
    return this._value.split('@')[0]
  }

  /**
   * 동등성 비교
   */
  equals(other: Email): boolean {
    return this._value === other._value
  }

  /**
   * 개인정보 보호를 위한 마스킹
   * user@example.com -> u***@example.com
   */
  mask(): string {
    const [localPart, domain] = this._value.split('@')
    if (localPart.length <= 2) {
      return `${localPart[0]}***@${domain}`
    }
    return `${localPart[0]}***${localPart[localPart.length - 1]}@${domain}`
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
