/**
 * ReferralCode Value Object
 *
 * 레퍼럴 초대 코드를 나타내는 값 객체
 * - 8자리 영숫자 (혼동 문자 제외)
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors/DomainError'

// 혼동 문자 제외 (0/O, 1/I/L)
const VALID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 8

export class ReferralCode {
  private constructor(private readonly _value: string) {
    Object.freeze(this)
  }

  /**
   * 새 레퍼럴 코드 생성 (랜덤)
   */
  static generate(): ReferralCode {
    let code = ''
    for (let i = 0; i < CODE_LENGTH; i++) {
      code += VALID_CHARS.charAt(Math.floor(Math.random() * VALID_CHARS.length))
    }
    return new ReferralCode(code)
  }

  /**
   * 문자열에서 생성 (검증 포함)
   */
  static create(value: string): Result<ReferralCode, ValidationError> {
    if (!value) {
      return Result.err(ValidationError.required('초대 코드'))
    }

    const normalized = value.toUpperCase().trim()

    if (normalized.length !== CODE_LENGTH) {
      return Result.err(
        ValidationError.invalidField(
          '초대 코드',
          `${CODE_LENGTH}자리여야 합니다`
        )
      )
    }

    // 유효 문자만 포함되어 있는지 확인
    for (const char of normalized) {
      if (!VALID_CHARS.includes(char)) {
        return Result.err(
          ValidationError.invalidField('초대 코드', '유효하지 않은 문자가 포함되어 있습니다')
        )
      }
    }

    return Result.ok(new ReferralCode(normalized))
  }

  /**
   * 신뢰할 수 있는 소스에서 생성 (DB 등)
   */
  static fromTrustedSource(value: string): ReferralCode {
    return new ReferralCode(value.toUpperCase())
  }

  get value(): string {
    return this._value
  }

  /**
   * URL에 사용하기 위한 형식
   */
  toUrlParam(): string {
    return this._value.toLowerCase()
  }

  equals(other: ReferralCode): boolean {
    if (!(other instanceof ReferralCode)) return false
    return this._value === other._value
  }

  toString(): string {
    return this._value
  }
}
