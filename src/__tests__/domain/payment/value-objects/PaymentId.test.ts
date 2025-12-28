/**
 * PaymentId Value Object 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { PaymentId } from '@/domain/payment/value-objects/PaymentId'
import { ValidationError } from '@/domain/errors'

describe('PaymentId Value Object', () => {
  describe('PaymentId.create', () => {
    it('should create PaymentId with valid UUID', () => {
      // Arrange
      const validUUID = '123e4567-e89b-12d3-a456-426614174000'

      // Act
      const result = PaymentId.create(validUUID)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(validUUID.toLowerCase())
    })

    it('should create PaymentId with uppercase UUID', () => {
      // Arrange
      const upperUUID = '123E4567-E89B-12D3-A456-426614174000'

      // Act
      const result = PaymentId.create(upperUUID)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(upperUUID.toLowerCase())
    })

    it('should fail for non-UUID string', () => {
      // Arrange & Act
      const result = PaymentId.create('not-a-uuid')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for empty string', () => {
      // Arrange & Act
      const result = PaymentId.create('')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for UUID without hyphens', () => {
      // Arrange & Act
      const result = PaymentId.create('123e4567e89b12d3a456426614174000')

      // Assert
      expect(result.isErr()).toBe(true)
    })
  })

  describe('PaymentId.generate', () => {
    it('should generate a valid PaymentId', () => {
      // Act
      const paymentId = PaymentId.generate()

      // Assert
      expect(paymentId).toBeDefined()
      expect(paymentId.value).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
      )
    })

    it('should generate unique PaymentIds', () => {
      // Act
      const id1 = PaymentId.generate()
      const id2 = PaymentId.generate()

      // Assert
      expect(id1.equals(id2)).toBe(false)
    })
  })

  describe('PaymentId.fromTrustedSource', () => {
    it('should create PaymentId from trusted source without validation', () => {
      // Arrange - simulating DB result
      const dbPaymentId = '123e4567-e89b-12d3-a456-426614174000'

      // Act
      const paymentId = PaymentId.fromTrustedSource(dbPaymentId)

      // Assert
      expect(paymentId.value).toBe(dbPaymentId)
    })

    it('should normalize to lowercase', () => {
      // Arrange
      const upperUUID = '123E4567-E89B-12D3-A456-426614174000'

      // Act
      const paymentId = PaymentId.fromTrustedSource(upperUUID)

      // Assert
      expect(paymentId.value).toBe(upperUUID.toLowerCase())
    })
  })

  describe('PaymentId.equals', () => {
    it('should return true for same UUID', () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000'
      const id1 = PaymentId.create(uuid).getValue()
      const id2 = PaymentId.create(uuid).getValue()

      // Act & Assert
      expect(id1.equals(id2)).toBe(true)
    })

    it('should return true for same UUID with different case', () => {
      // Arrange
      const id1 = PaymentId.create('123e4567-e89b-12d3-a456-426614174000').getValue()
      const id2 = PaymentId.create('123E4567-E89B-12D3-A456-426614174000').getValue()

      // Act & Assert
      expect(id1.equals(id2)).toBe(true)
    })

    it('should return false for different UUIDs', () => {
      // Arrange
      const id1 = PaymentId.create('123e4567-e89b-12d3-a456-426614174000').getValue()
      const id2 = PaymentId.create('550e8400-e29b-41d4-a716-446655440000').getValue()

      // Act & Assert
      expect(id1.equals(id2)).toBe(false)
    })
  })

  describe('PaymentId serialization', () => {
    it('should serialize to string', () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000'
      const paymentId = PaymentId.create(uuid).getValue()

      // Act
      const str = paymentId.toString()

      // Assert
      expect(str).toBe(uuid)
    })

    it('should serialize to JSON', () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000'
      const paymentId = PaymentId.create(uuid).getValue()

      // Act
      const json = JSON.stringify({ paymentId })

      // Assert
      expect(json).toContain(uuid)
    })
  })
})
