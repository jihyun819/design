/**
 * TransactionId Value Object
 *
 * 포인트 트랜잭션 고유 식별자
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors/DomainError'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export class TransactionId {
  private constructor(private readonly _value: string) {
    Object.freeze(this)
  }

  /**
   * 트랜잭션 ID 생성 (검증 포함)
   */
  static create(value: string): Result<TransactionId, ValidationError> {
    if (!value || value.trim() === '') {
      return Result.err(ValidationError.required('트랜잭션 ID'))
    }

    const trimmed = value.trim().toLowerCase()

    if (!UUID_REGEX.test(trimmed)) {
      return Result.err(ValidationError.invalidFormat('트랜잭션 ID', 'UUID'))
    }

    return Result.ok(new TransactionId(trimmed))
  }

  /**
   * 새 ID 생성 (crypto.randomUUID 사용)
   */
  static generate(): TransactionId {
    const uuid = crypto.randomUUID()
    return new TransactionId(uuid)
  }

  /**
   * 신뢰할 수 있는 소스에서 생성
   */
  static fromTrustedSource(value: string): TransactionId {
    return new TransactionId(value.toLowerCase())
  }

  get value(): string {
    return this._value
  }

  equals(other: TransactionId): boolean {
    if (!(other instanceof TransactionId)) return false
    return this._value === other._value
  }

  toString(): string {
    return this._value
  }
}
