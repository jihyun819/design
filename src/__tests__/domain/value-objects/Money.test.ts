/**
 * Money Value Object 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { Money } from '@/domain/value-objects/Money'
import { ValidationError } from '@/domain/errors'

describe('Money Value Object', () => {
  describe('Money.create', () => {
    it('should create Money with valid positive amount', () => {
      // Arrange & Act
      const result = Money.create(1000)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().amount).toBe(1000)
    })

    it('should create Money with zero amount', () => {
      // Arrange & Act
      const result = Money.create(0)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().amount).toBe(0)
    })

    it('should fail for negative amount', () => {
      // Arrange & Act
      const result = Money.create(-100)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should handle decimal amounts', () => {
      // Arrange & Act
      const result = Money.create(1000.5)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().amount).toBe(1000.5)
    })
  })

  describe('Money.add', () => {
    it('should add two Money values', () => {
      // Arrange
      const money1 = Money.create(1000).getValue()
      const money2 = Money.create(500).getValue()

      // Act
      const result = money1.add(money2)

      // Assert
      expect(result.amount).toBe(1500)
    })

    it('should handle adding zero', () => {
      // Arrange
      const money1 = Money.create(1000).getValue()
      const money2 = Money.create(0).getValue()

      // Act
      const result = money1.add(money2)

      // Assert
      expect(result.amount).toBe(1000)
    })
  })

  describe('Money.subtract', () => {
    it('should subtract Money when result is positive', () => {
      // Arrange
      const money1 = Money.create(1000).getValue()
      const money2 = Money.create(300).getValue()

      // Act
      const result = money1.subtract(money2)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().amount).toBe(700)
    })

    it('should allow subtracting to zero', () => {
      // Arrange
      const money1 = Money.create(1000).getValue()
      const money2 = Money.create(1000).getValue()

      // Act
      const result = money1.subtract(money2)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().amount).toBe(0)
    })

    it('should fail when result would be negative', () => {
      // Arrange
      const money1 = Money.create(100).getValue()
      const money2 = Money.create(500).getValue()

      // Act
      const result = money1.subtract(money2)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })
  })

  describe('Money.multiply', () => {
    it('should multiply by a positive factor', () => {
      // Arrange
      const money = Money.create(1000).getValue()

      // Act
      const result = money.multiply(1.5)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().amount).toBe(1500)
    })

    it('should multiply by zero', () => {
      // Arrange
      const money = Money.create(1000).getValue()

      // Act
      const result = money.multiply(0)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().amount).toBe(0)
    })

    it('should handle decimal factors', () => {
      // Arrange
      const money = Money.create(100).getValue()

      // Act
      const result = money.multiply(0.1)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().amount).toBe(10)
    })

    it('should fail for negative factor', () => {
      // Arrange
      const money = Money.create(1000).getValue()

      // Act
      const result = money.multiply(-2)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })
  })

  describe('Money.unsafeMultiply', () => {
    it('should multiply without validation', () => {
      // Arrange
      const money = Money.create(1000).getValue()

      // Act
      const result = money.unsafeMultiply(2)

      // Assert
      expect(result.amount).toBe(2000)
    })

    it('should allow negative factor (unsafe)', () => {
      // Arrange
      const money = Money.create(1000).getValue()

      // Act
      const result = money.unsafeMultiply(-1)

      // Assert - 음수 Money가 생성됨 (unsafe이므로 허용)
      expect(result.amount).toBe(-1000)
    })
  })

  describe('Money.equals', () => {
    it('should return true for same amount', () => {
      // Arrange
      const money1 = Money.create(1000).getValue()
      const money2 = Money.create(1000).getValue()

      // Act & Assert
      expect(money1.equals(money2)).toBe(true)
    })

    it('should return false for different amounts', () => {
      // Arrange
      const money1 = Money.create(1000).getValue()
      const money2 = Money.create(2000).getValue()

      // Act & Assert
      expect(money1.equals(money2)).toBe(false)
    })
  })

  describe('Money.fromTrustedSource', () => {
    it('should create Money from trusted source without validation', () => {
      // Arrange - simulating DB result
      const dbAmount = 5000

      // Act
      const money = Money.fromTrustedSource(dbAmount)

      // Assert
      expect(money.amount).toBe(dbAmount)
    })

    it('should create Money from zero (trusted source)', () => {
      // Arrange
      const dbAmount = 0

      // Act
      const money = Money.fromTrustedSource(dbAmount)

      // Assert
      expect(money.amount).toBe(0)
    })

    it('should allow negative amounts from trusted source (unsafe)', () => {
      // Arrange - DB might have negative values (refunds, adjustments)
      const dbAmount = -1000

      // Act
      const money = Money.fromTrustedSource(dbAmount)

      // Assert - 검증 없이 생성됨
      expect(money.amount).toBe(-1000)
    })
  })

  describe('Money formatting', () => {
    it('should format as Korean Won', () => {
      // Arrange
      const money = Money.create(10000).getValue()

      // Act
      const formatted = money.formatKRW()

      // Assert
      expect(formatted).toContain('10,000')
    })

    it('should format zero correctly', () => {
      // Arrange
      const money = Money.create(0).getValue()

      // Act
      const formatted = money.formatKRW()

      // Assert
      expect(formatted).toContain('0')
    })
  })

  describe('Money immutability', () => {
    it('should not mutate original when adding', () => {
      // Arrange
      const original = Money.create(1000).getValue()
      const toAdd = Money.create(500).getValue()

      // Act
      original.add(toAdd)

      // Assert
      expect(original.amount).toBe(1000)
    })

    it('should not mutate original when multiplying', () => {
      // Arrange
      const original = Money.create(1000).getValue()

      // Act
      original.multiply(2) // Returns Result<Money>, original unchanged

      // Assert
      expect(original.amount).toBe(1000)
    })

    it('should not mutate original when unsafeMultiplying', () => {
      // Arrange
      const original = Money.create(1000).getValue()

      // Act
      original.unsafeMultiply(2) // Returns new Money, original unchanged

      // Assert
      expect(original.amount).toBe(1000)
    })
  })
})
