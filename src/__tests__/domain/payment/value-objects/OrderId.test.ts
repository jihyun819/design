/**
 * OrderId Value Object 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { OrderId } from '@/domain/payment/value-objects/OrderId'
import { ValidationError } from '@/domain/errors'

describe('OrderId Value Object', () => {
  describe('OrderId.create', () => {
    it('should create OrderId with valid format', () => {
      // Arrange
      const validOrderId = 'ORDER_1703391234567_abc123'

      // Act
      const result = OrderId.create(validOrderId)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(validOrderId)
    })

    it('should fail for order ID not starting with ORDER_', () => {
      // Arrange & Act
      const result = OrderId.create('INVALID_1703391234567_abc123')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for empty string', () => {
      // Arrange & Act
      const result = OrderId.create('')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for order ID without timestamp', () => {
      // Arrange & Act
      const result = OrderId.create('ORDER_abc123')

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should fail for order ID that is too long', () => {
      // Arrange - Max length is 64 characters per Toss
      const longId = 'ORDER_1703391234567_' + 'a'.repeat(50)

      // Act
      const result = OrderId.create(longId)

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should fail for order ID with special characters', () => {
      // Arrange - Only alphanumeric, -, _ allowed
      const result = OrderId.create('ORDER_1703391234567_abc@#$')

      // Assert
      expect(result.isErr()).toBe(true)
    })
  })

  describe('OrderId.generate', () => {
    it('should generate a valid OrderId', () => {
      // Act
      const orderId = OrderId.generate()

      // Assert
      expect(orderId).toBeDefined()
      expect(orderId.value).toMatch(/^ORDER_\d{13}_[a-z0-9]+$/)
    })

    it('should generate unique OrderIds', () => {
      // Act
      const id1 = OrderId.generate()
      const id2 = OrderId.generate()

      // Assert
      expect(id1.equals(id2)).toBe(false)
    })

    it('should generate OrderId with valid length', () => {
      // Act
      const orderId = OrderId.generate()

      // Assert - Should be within Toss limit (64 chars)
      expect(orderId.value.length).toBeLessThanOrEqual(64)
    })
  })

  describe('OrderId.fromTrustedSource', () => {
    it('should create OrderId from trusted source without validation', () => {
      // Arrange - simulating DB result
      const dbOrderId = 'ORDER_1703391234567_abc123'

      // Act
      const orderId = OrderId.fromTrustedSource(dbOrderId)

      // Assert
      expect(orderId.value).toBe(dbOrderId)
    })
  })

  describe('OrderId.equals', () => {
    it('should return true for same order ID', () => {
      // Arrange
      const orderIdStr = 'ORDER_1703391234567_abc123'
      const id1 = OrderId.create(orderIdStr).getValue()
      const id2 = OrderId.create(orderIdStr).getValue()

      // Act & Assert
      expect(id1.equals(id2)).toBe(true)
    })

    it('should return false for different order IDs', () => {
      // Arrange
      const id1 = OrderId.create('ORDER_1703391234567_abc123').getValue()
      const id2 = OrderId.create('ORDER_1703391234568_def456').getValue()

      // Act & Assert
      expect(id1.equals(id2)).toBe(false)
    })
  })

  describe('OrderId.getTimestamp', () => {
    it('should extract timestamp from order ID', () => {
      // Arrange
      const timestamp = 1703391234567
      const orderId = OrderId.create(`ORDER_${timestamp}_abc123`).getValue()

      // Act
      const extracted = orderId.getTimestamp()

      // Assert
      expect(extracted).toBe(timestamp)
    })
  })

  describe('OrderId serialization', () => {
    it('should serialize to string', () => {
      // Arrange
      const orderIdStr = 'ORDER_1703391234567_abc123'
      const orderId = OrderId.create(orderIdStr).getValue()

      // Act
      const str = orderId.toString()

      // Assert
      expect(str).toBe(orderIdStr)
    })

    it('should serialize to JSON', () => {
      // Arrange
      const orderIdStr = 'ORDER_1703391234567_abc123'
      const orderId = OrderId.create(orderIdStr).getValue()

      // Act
      const json = JSON.stringify({ orderId })

      // Assert
      expect(json).toContain(orderIdStr)
    })
  })
})
