/**
 * GoodsCode Value Object
 *
 * 기프티쇼 상품 코드를 나타내는 불변 값 객체
 * - 영문/숫자만 허용
 * - 최대 50자
 * - 불변성 보장
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors'

// 영문자와 숫자만 허용하는 정규식
const GOODS_CODE_PATTERN = /^[A-Za-z0-9]+$/

export class GoodsCode {
  private constructor(private readonly _value: string) {
    Object.freeze(this)
  }

  /**
   * GoodsCode 생성 팩토리 메서드 (검증 포함)
   * @param value 상품 코드 문자열
   */
  static create(value: string): Result<GoodsCode, ValidationError> {
    // trim
    const trimmed = value.trim()

    // 빈 문자열 체크
    if (trimmed.length === 0) {
      return Result.err(ValidationError.required('상품 코드'))
    }

    // 최대 길이 체크
    if (trimmed.length > 50) {
      return Result.err(
        ValidationError.invalidField('상품 코드', '최대 50자까지 입력 가능합니다')
      )
    }

    // 패턴 체크 (영문/숫자만)
    if (!GOODS_CODE_PATTERN.test(trimmed)) {
      return Result.err(
        ValidationError.invalidField('상품 코드', '영문자와 숫자만 사용 가능합니다')
      )
    }

    return Result.ok(new GoodsCode(trimmed))
  }

  /**
   * 신뢰할 수 있는 소스에서 GoodsCode 생성 (검증 생략)
   * 데이터베이스에서 읽어온 값 등 이미 검증된 값에 사용
   *
   * @param value 상품 코드 문자열 (이미 검증된 값)
   */
  static fromTrustedSource(value: string): GoodsCode {
    return new GoodsCode(value)
  }

  /**
   * 상품 코드 값
   */
  get value(): string {
    return this._value
  }

  /**
   * 동등성 비교 (대소문자 구분)
   */
  equals(other: GoodsCode): boolean {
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
