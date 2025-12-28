/**
 * ExchangeId Value Object 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { ExchangeId } from '@/domain/giftshop/value-objects/ExchangeId'
import { ValidationError } from '@/domain/errors'

describe('ExchangeId Value Object', () => {
  describe('ExchangeId.create', () => {
    it('should create ExchangeId with valid UUID', () => {
      // Arrange
      const validUUID = '123e4567-e89b-12d3-a456-426614174000'

      // Act
      const result = ExchangeId.create(validUUID)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(validUUID.toLowerCase())
    })

    it('should create ExchangeId with uppercase UUID', () => {
      // Arrange
      const upperUUID = '123E4567-E89B-12D3-A456-426614174000'

      // Act
      const result = ExchangeId.create(upperUUID)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(upperUUID.toLowerCase())
    })

    it('should fail for non-UUID string', () => {
      // Arrange & Act
      const result = ExchangeId.create('not-a-uuid')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for empty string', () => {
      // Arrange & Act
      const result = ExchangeId.create('')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for UUID without hyphens', () => {
      // Arrange & Act
      const result = ExchangeId.create('123e4567e89b12d3a456426614174000')

      // Assert
      expect(result.isErr()).toBe(true)
    })
  })

  describe('ExchangeId.generate', () => {
    it('should generate a valid ExchangeId', () => {
      // Act
      const exchangeId = ExchangeId.generate()

      // Assert
      expect(exchangeId).toBeDefined()
      expect(exchangeId.value).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
      )
    })

    it('should generate unique ExchangeIds', () => {
      // Act
      const id1 = ExchangeId.generate()
      const id2 = ExchangeId.generate()

      // Assert
      expect(id1.equals(id2)).toBe(false)
    })
  })

  describe('ExchangeId.fromTrustedSource', () => {
    it('should create ExchangeId from trusted source without validation', () => {
      // Arrange - simulating DB result
      const dbExchangeId = '123e4567-e89b-12d3-a456-426614174000'

      // Act
      const exchangeId = ExchangeId.fromTrustedSource(dbExchangeId)

      // Assert
      expect(exchangeId.value).toBe(dbExchangeId)
    })

    it('should normalize to lowercase', () => {
      // Arrange
      const upperUUID = '123E4567-E89B-12D3-A456-426614174000'

      // Act
      const exchangeId = ExchangeId.fromTrustedSource(upperUUID)

      // Assert
      expect(exchangeId.value).toBe(upperUUID.toLowerCase())
    })
  })

  describe('ExchangeId.equals', () => {
    it('should return true for same UUID', () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000'
      const id1 = ExchangeId.create(uuid).getValue()
      const id2 = ExchangeId.create(uuid).getValue()

      // Act & Assert
      expect(id1.equals(id2)).toBe(true)
    })

    it('should return true for same UUID with different case', () => {
      // Arrange
      const id1 = ExchangeId.create('123e4567-e89b-12d3-a456-426614174000').getValue()
      const id2 = ExchangeId.create('123E4567-E89B-12D3-A456-426614174000').getValue()

      // Act & Assert
      expect(id1.equals(id2)).toBe(true)
    })

    it('should return false for different UUIDs', () => {
      // Arrange
      const id1 = ExchangeId.create('123e4567-e89b-12d3-a456-426614174000').getValue()
      const id2 = ExchangeId.create('550e8400-e29b-41d4-a716-446655440000').getValue()

      // Act & Assert
      expect(id1.equals(id2)).toBe(false)
    })
  })

  describe('ExchangeId serialization', () => {
    it('should serialize to string', () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000'
      const exchangeId = ExchangeId.create(uuid).getValue()

      // Act
      const str = exchangeId.toString()

      // Assert
      expect(str).toBe(uuid)
    })

    it('should serialize to JSON', () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000'
      const exchangeId = ExchangeId.create(uuid).getValue()

      // Act
      const json = JSON.stringify({ exchangeId })

      // Assert
      expect(json).toContain(uuid)
    })
  })
})
