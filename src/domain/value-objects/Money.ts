/**
 * Money Value Object
 *
 * 금액을 나타내는 불변 값 객체
 * - 음수 금액 불가
 * - 불변성 보장
 * - 안전한 연산 메서드 제공
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors'
import { Guard } from '@/shared/guard'

export class Money {
  private constructor(private readonly _amount: number) {
    // private constructor - factory method를 통해서만 생성
    Object.freeze(this)
  }

  /**
   * Money 생성 팩토리 메서드
   * @param amount 금액 (0 이상)
   */
  static create(amount: number): Result<Money, ValidationError> {
    const guardResult = Guard.isNonNegative(amount, '금액')
    if (guardResult.isErr()) {
      return Result.err(guardResult.getError())
    }
    return Result.ok(new Money(amount))
  }

  /**
   * 0원 Money 인스턴스
   */
  static zero(): Money {
    return new Money(0)
  }

  /**
   * 신뢰할 수 있는 소스에서 Money 생성 (검증 생략)
   * 데이터베이스에서 읽어온 값 등 이미 검증된 값에 사용
   *
   * ⚠️ 주의: 이 메서드는 검증을 수행하지 않습니다.
   * 검증되지 않은 입력에는 반드시 create()를 사용하세요.
   *
   * @example
   * ```ts
   * // ✅ Good: DB에서 읽어온 값
   * const money = Money.fromTrustedSource(dbRow.amount)
   *
   * // ❌ Bad: 사용자 입력
   * const money = Money.fromTrustedSource(req.body.amount) // create() 사용!
   * ```
   *
   * @param amount 금액 (이미 검증된 값, 0 이상)
   */
  static fromTrustedSource(amount: number): Money {
    return new Money(amount)
  }

  /**
   * 금액 값
   */
  get amount(): number {
    return this._amount
  }

  /**
   * 덧셈 (불변 - 새 Money 반환)
   */
  add(other: Money): Money {
    return new Money(this._amount + other._amount)
  }

  /**
   * 뺄셈 (결과가 음수면 에러)
   */
  subtract(other: Money): Result<Money, ValidationError> {
    const newAmount = this._amount - other._amount
    if (newAmount < 0) {
      return Result.err(
        ValidationError.invalidField('금액', '잔액이 부족합니다')
      )
    }
    return Result.ok(new Money(newAmount))
  }

  /**
   * 곱셈 (불변 - 새 Money 반환)
   * @param factor 양수 (0 이상)
   */
  multiply(factor: number): Result<Money, ValidationError> {
    if (factor < 0) {
      return Result.err(
        ValidationError.invalidField('factor', '곱셈 인수는 0 이상이어야 합니다')
      )
    }
    return Result.ok(new Money(this._amount * factor))
  }

  /**
   * 곱셈 (검증 없이 - 내부 계산용)
   * ⚠️ 주의: factor가 음수면 음수 Money가 생성됩니다.
   * 외부 입력에는 multiply()를 사용하세요.
   */
  unsafeMultiply(factor: number): Money {
    return new Money(this._amount * factor)
  }

  /**
   * 동등성 비교
   */
  equals(other: Money): boolean {
    return this._amount === other._amount
  }

  /**
   * 비교 (this > other면 양수, 같으면 0, this < other면 음수)
   */
  compareTo(other: Money): number {
    return this._amount - other._amount
  }

  /**
   * this가 other보다 큰지
   */
  isGreaterThan(other: Money): boolean {
    return this._amount > other._amount
  }

  /**
   * this가 other보다 작은지
   */
  isLessThan(other: Money): boolean {
    return this._amount < other._amount
  }

  /**
   * this가 other 이상인지
   */
  isGreaterThanOrEqual(other: Money): boolean {
    return this._amount >= other._amount
  }

  /**
   * 한국 원화 형식으로 포맷팅
   */
  formatKRW(): string {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
    }).format(this._amount)
  }

  /**
   * 숫자만 천단위 콤마로 포맷팅
   */
  formatWithCommas(): string {
    return new Intl.NumberFormat('ko-KR').format(this._amount)
  }

  /**
   * JSON 직렬화
   */
  toJSON(): number {
    return this._amount
  }

  /**
   * 문자열 표현
   */
  toString(): string {
    return `Money(${this._amount})`
  }
}
