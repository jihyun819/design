/**
 * PointCost Value Object 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 *
 * 양의 정수 포인트를 나타내는 값 객체
 */

import { PointCost } from '@/domain/giftshop/value-objects/PointCost'
import { ValidationError } from '@/domain/errors'

describe('PointCost Value Object', () => {
  describe('PointCost.create', () => {
    it('should create PointCost with valid positive integer', () => {
      // Arrange & Act
      const result = PointCost.create(1000)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(1000)
    })

    it('should create PointCost with minimum value (1)', () => {
      // Arrange & Act
      const result = PointCost.create(1)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(1)
    })

    it('should create PointCost with large value', () => {
      // Arrange & Act
      const result = PointCost.create(1000000)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(1000000)
    })

    it('should fail for zero', () => {
      // Arrange & Act
      const result = PointCost.create(0)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for negative number', () => {
      // Arrange & Act
      const result = PointCost.create(-100)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for decimal number', () => {
      // Arrange & Act
      const result = PointCost.create(100.5)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for NaN', () => {
      // Arrange & Act
      const result = PointCost.create(NaN)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for Infinity', () => {
      // Arrange & Act
      const result = PointCost.create(Infinity)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })
  })

  describe('PointCost.fromTrustedSource', () => {
    it('should create PointCost from trusted source without validation', () => {
      // Arrange - simulating DB result
      const dbPointCost = 5000

      // Act
      const pointCost = PointCost.fromTrustedSource(dbPointCost)

      // Assert
      expect(pointCost.value).toBe(5000)
    })
  })

  describe('PointCost.equals', () => {
    it('should return true for same value', () => {
      // Arrange
      const cost1 = PointCost.create(1000).getValue()
      const cost2 = PointCost.create(1000).getValue()

      // Act & Assert
      expect(cost1.equals(cost2)).toBe(true)
    })

    it('should return false for different values', () => {
      // Arrange
      const cost1 = PointCost.create(1000).getValue()
      const cost2 = PointCost.create(2000).getValue()

      // Act & Assert
      expect(cost1.equals(cost2)).toBe(false)
    })
  })

  describe('PointCost comparison methods', () => {
    it('isGreaterThan should return true when value is greater', () => {
      // Arrange
      const cost1 = PointCost.create(2000).getValue()
      const cost2 = PointCost.create(1000).getValue()

      // Act & Assert
      expect(cost1.isGreaterThan(cost2)).toBe(true)
      expect(cost2.isGreaterThan(cost1)).toBe(false)
    })

    it('isLessThan should return true when value is less', () => {
      // Arrange
      const cost1 = PointCost.create(1000).getValue()
      const cost2 = PointCost.create(2000).getValue()

      // Act & Assert
      expect(cost1.isLessThan(cost2)).toBe(true)
      expect(cost2.isLessThan(cost1)).toBe(false)
    })

    it('isGreaterThanOrEqual should return true when value is greater or equal', () => {
      // Arrange
      const cost1 = PointCost.create(1000).getValue()
      const cost2 = PointCost.create(1000).getValue()
      const cost3 = PointCost.create(500).getValue()

      // Act & Assert
      expect(cost1.isGreaterThanOrEqual(cost2)).toBe(true)
      expect(cost1.isGreaterThanOrEqual(cost3)).toBe(true)
      expect(cost3.isGreaterThanOrEqual(cost1)).toBe(false)
    })
  })

  describe('PointCost formatting', () => {
    it('should format with comma separator', () => {
      // Arrange
      const cost = PointCost.create(1234567).getValue()

      // Act
      const formatted = cost.format()

      // Assert
      expect(formatted).toBe('1,234,567')
    })

    it('should format with custom suffix', () => {
      // Arrange
      const cost = PointCost.create(1000).getValue()

      // Act
      const formatted = cost.format('P')

      // Assert
      expect(formatted).toBe('1,000P')
    })
  })

  describe('PointCost serialization', () => {
    it('should serialize to number', () => {
      // Arrange
      const cost = PointCost.create(1000).getValue()

      // Act
      const num = cost.toNumber()

      // Assert
      expect(num).toBe(1000)
    })

    it('should serialize to JSON', () => {
      // Arrange
      const cost = PointCost.create(1000).getValue()

      // Act
      const json = JSON.stringify({ cost })

      // Assert
      expect(json).toContain('1000')
    })

    it('should serialize to string', () => {
      // Arrange
      const cost = PointCost.create(1000).getValue()

      // Act
      const str = cost.toString()

      // Assert
      expect(str).toBe('1000')
    })
  })
})
