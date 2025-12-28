/**
 * Rating Value Object
 *
 * 리뷰 별점 (1-5)
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors/DomainError'

export class Rating {
  private static readonly MIN_RATING = 1
  private static readonly MAX_RATING = 5

  private constructor(private readonly _value: number) {
    Object.freeze(this)
  }

  static create(value: number): Result<Rating, ValidationError> {
    if (value === null || value === undefined) {
      return Result.err(ValidationError.required('별점'))
    }

    if (!Number.isInteger(value)) {
      return Result.err(ValidationError.invalidField('별점', '정수만 허용됩니다'))
    }

    if (value < Rating.MIN_RATING || value > Rating.MAX_RATING) {
      return Result.err(
        ValidationError.invalidField('별점', `${Rating.MIN_RATING}~${Rating.MAX_RATING} 사이의 값이어야 합니다`)
      )
    }

    return Result.ok(new Rating(value))
  }

  static fromTrustedSource(value: number): Rating {
    return new Rating(value)
  }

  get value(): number {
    return this._value
  }

  /**
   * 별 아이콘 표시용 배열 반환
   */
  toStars(): boolean[] {
    return Array.from({ length: Rating.MAX_RATING }, (_, i) => i < this._value)
  }

  /**
   * 평가 수준
   */
  getLevel(): 'poor' | 'fair' | 'good' | 'excellent' {
    if (this._value <= 2) return 'poor'
    if (this._value === 3) return 'fair'
    if (this._value === 4) return 'good'
    return 'excellent'
  }

  equals(other: Rating): boolean {
    if (!(other instanceof Rating)) return false
    return this._value === other._value
  }

  toString(): string {
    return `${this._value}점`
  }
}
