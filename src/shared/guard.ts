/**
 * Guard Utilities
 *
 * Value Object 및 Entity 생성 시 유효성 검사를 위한 가드 함수들
 * 모든 가드는 Result<void, ValidationError>를 반환하여 체이닝 가능
 */

import { Result } from './result'
import { ValidationError } from '@/domain/errors'

/**
 * Guard 유틸리티 클래스
 * 정적 메서드로 다양한 검증 함수 제공
 */
export class Guard {
  /**
   * null 또는 undefined 검사
   */
  static againstNullOrUndefined(
    value: unknown,
    name: string
  ): Result<void, ValidationError> {
    if (value === null || value === undefined) {
      return Result.err(ValidationError.required(name))
    }
    return Result.ok(undefined)
  }

  /**
   * 빈 문자열 검사 (공백만 있는 경우도 빈 문자열로 처리)
   */
  static againstEmpty(
    value: string,
    name: string
  ): Result<void, ValidationError> {
    if (value.trim().length === 0) {
      return Result.err(ValidationError.required(name))
    }
    return Result.ok(undefined)
  }

  /**
   * 숫자 범위 검사 (inclusive)
   */
  static inRange(
    value: number,
    min: number,
    max: number,
    name: string
  ): Result<void, ValidationError> {
    if (value < min || value > max) {
      return Result.err(
        ValidationError.invalidField(
          name,
          `${min}에서 ${max} 사이여야 합니다`
        )
      )
    }
    return Result.ok(undefined)
  }

  /**
   * 이메일 형식 검사
   */
  static isValidEmail(email: string): Result<void, ValidationError> {
    // RFC 5322 간소화 버전
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return Result.err(
        ValidationError.invalidFormat('이메일', 'example@domain.com')
      )
    }
    return Result.ok(undefined)
  }

  /**
   * 한국 전화번호 형식 검사 (하이픈 없이 숫자만)
   */
  static isValidPhoneNumber(phone: string): Result<void, ValidationError> {
    // 010, 011 등으로 시작하는 10-11자리 숫자
    const phoneRegex = /^01[0-9]{8,9}$/
    if (!phoneRegex.test(phone)) {
      return Result.err(
        ValidationError.invalidFormat('전화번호', '01012345678')
      )
    }
    return Result.ok(undefined)
  }

  /**
   * 양수 검사 (0 미포함)
   */
  static isPositive(
    value: number,
    name: string
  ): Result<void, ValidationError> {
    if (value <= 0) {
      return Result.err(
        ValidationError.invalidField(name, '0보다 커야 합니다')
      )
    }
    return Result.ok(undefined)
  }

  /**
   * 0 이상 검사 (음수 불가)
   */
  static isNonNegative(
    value: number,
    name: string
  ): Result<void, ValidationError> {
    if (value < 0) {
      return Result.err(
        ValidationError.invalidField(name, '0 이상이어야 합니다')
      )
    }
    return Result.ok(undefined)
  }

  /**
   * 최소 길이 검사
   */
  static hasMinLength(
    value: string,
    minLength: number,
    name: string
  ): Result<void, ValidationError> {
    if (value.length < minLength) {
      return Result.err(
        ValidationError.invalidField(name, `최소 ${minLength}자 이상이어야 합니다`)
      )
    }
    return Result.ok(undefined)
  }

  /**
   * 최대 길이 검사
   */
  static hasMaxLength(
    value: string,
    maxLength: number,
    name: string
  ): Result<void, ValidationError> {
    if (value.length > maxLength) {
      return Result.err(
        ValidationError.invalidField(name, `최대 ${maxLength}자 이하여야 합니다`)
      )
    }
    return Result.ok(undefined)
  }

  /**
   * 여러 가드 결과 합치기
   * 모두 Ok면 Ok, 하나라도 Err면 첫 번째 Err 반환
   */
  static combine(
    guards: Result<void, ValidationError>[]
  ): Result<void, ValidationError> {
    for (const guard of guards) {
      if (guard.isErr()) {
        return guard
      }
    }
    return Result.ok(undefined)
  }

  /**
   * UUID 형식 검사
   */
  static isValidUUID(value: string): Result<void, ValidationError> {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(value)) {
      return Result.err(
        ValidationError.invalidFormat('ID', 'UUID 형식')
      )
    }
    return Result.ok(undefined)
  }

  /**
   * 정규식 패턴 검사
   */
  static matchesPattern(
    value: string,
    pattern: RegExp,
    name: string,
    formatDescription: string
  ): Result<void, ValidationError> {
    if (!pattern.test(value)) {
      return Result.err(
        ValidationError.invalidFormat(name, formatDescription)
      )
    }
    return Result.ok(undefined)
  }
}
