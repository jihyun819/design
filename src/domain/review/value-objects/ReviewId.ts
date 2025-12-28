/**
 * ReviewId Value Object
 *
 * 리뷰 고유 식별자
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors/DomainError'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export class ReviewId {
  private constructor(private readonly _value: string) {
    Object.freeze(this)
  }

  static create(value: string): Result<ReviewId, ValidationError> {
    if (!value || value.trim() === '') {
      return Result.err(ValidationError.required('리뷰 ID'))
    }

    const trimmed = value.trim().toLowerCase()

    if (!UUID_REGEX.test(trimmed)) {
      return Result.err(ValidationError.invalidFormat('리뷰 ID', 'UUID'))
    }

    return Result.ok(new ReviewId(trimmed))
  }

  static generate(): ReviewId {
    const uuid = crypto.randomUUID()
    return new ReviewId(uuid)
  }

  static fromTrustedSource(value: string): ReviewId {
    return new ReviewId(value.toLowerCase())
  }

  get value(): string {
    return this._value
  }

  equals(other: ReviewId): boolean {
    if (!(other instanceof ReviewId)) return false
    return this._value === other._value
  }

  toString(): string {
    return this._value
  }
}
