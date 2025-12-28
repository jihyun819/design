/**
 * PhoneNumber Value Object
 *
 * 한국 휴대전화 번호를 나타내는 불변 값 객체
 * - 01X로 시작하는 10-11자리 숫자만 허용
 * - 하이픈 없이 숫자만 저장
 * - 포맷팅 메서드 제공
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors'
import { Guard } from '@/shared/guard'

export class PhoneNumber {
  private constructor(private readonly _value: string) {
    Object.freeze(this)
  }

  /**
   * PhoneNumber 생성 팩토리 메서드
   * @param value 하이픈 없는 숫자만 (예: 01012345678)
   */
  static create(value: string): Result<PhoneNumber, ValidationError> {
    const guardResult = Guard.isValidPhoneNumber(value)
    if (guardResult.isErr()) {
      return Result.err(guardResult.getError())
    }
    return Result.ok(new PhoneNumber(value))
  }

  /**
   * 신뢰할 수 있는 소스에서 PhoneNumber 생성 (검증 생략)
   * 데이터베이스에서 읽어온 값 등 이미 검증된 값에 사용
   *
   * @param value 하이픈 없는 숫자 (이미 검증된 값)
   */
  static fromTrustedSource(value: string): PhoneNumber {
    return new PhoneNumber(value)
  }

  /**
   * 원본 값 (하이픈 없는 숫자)
   */
  get value(): string {
    return this._value
  }

  /**
   * 하이픈 포함 형식으로 포맷팅
   * 11자리: 010-1234-5678
   * 10자리: 010-123-4567
   */
  format(): string {
    if (this._value.length === 11) {
      return `${this._value.slice(0, 3)}-${this._value.slice(3, 7)}-${this._value.slice(7)}`
    }
    // 10자리
    return `${this._value.slice(0, 3)}-${this._value.slice(3, 6)}-${this._value.slice(6)}`
  }

  /**
   * 중간 번호 마스킹
   * 010-****-5678 형식
   */
  mask(): string {
    if (this._value.length === 11) {
      return `${this._value.slice(0, 3)}-****-${this._value.slice(7)}`
    }
    // 10자리
    return `${this._value.slice(0, 3)}-***-${this._value.slice(6)}`
  }

  /**
   * 동등성 비교
   */
  equals(other: PhoneNumber): boolean {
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
    return this.format()
  }
}
