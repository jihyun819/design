/**
 * PhoneNumber Value Object 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { PhoneNumber } from '@/domain/value-objects/PhoneNumber'
import { ValidationError } from '@/domain/errors'

describe('PhoneNumber Value Object', () => {
  describe('PhoneNumber.create', () => {
    it('should create PhoneNumber with valid 11-digit number', () => {
      // Arrange & Act
      const result = PhoneNumber.create('01012345678')

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe('01012345678')
    })

    it('should create PhoneNumber with valid 10-digit number', () => {
      // Arrange & Act
      const result = PhoneNumber.create('0101234567')

      // Assert
      expect(result.isOk()).toBe(true)
    })

    it('should fail for number with hyphens', () => {
      // Arrange & Act
      const result = PhoneNumber.create('010-1234-5678')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for landline number', () => {
      // Arrange & Act
      const result = PhoneNumber.create('0212345678')

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should fail for too short number', () => {
      // Arrange & Act
      const result = PhoneNumber.create('0101234')

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should fail for too long number', () => {
      // Arrange & Act
      const result = PhoneNumber.create('010123456789')

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should fail for empty string', () => {
      // Arrange & Act
      const result = PhoneNumber.create('')

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should fail for non-numeric characters', () => {
      // Arrange & Act
      const result = PhoneNumber.create('0101234567a')

      // Assert
      expect(result.isErr()).toBe(true)
    })
  })

  describe('PhoneNumber.format', () => {
    it('should format 11-digit number with hyphens', () => {
      // Arrange
      const phone = PhoneNumber.create('01012345678').getValue()

      // Act
      const formatted = phone.format()

      // Assert
      expect(formatted).toBe('010-1234-5678')
    })

    it('should format 10-digit number with hyphens', () => {
      // Arrange
      const phone = PhoneNumber.create('0101234567').getValue()

      // Act
      const formatted = phone.format()

      // Assert
      expect(formatted).toBe('010-123-4567')
    })
  })

  describe('PhoneNumber.equals', () => {
    it('should return true for same phone number', () => {
      // Arrange
      const phone1 = PhoneNumber.create('01012345678').getValue()
      const phone2 = PhoneNumber.create('01012345678').getValue()

      // Act & Assert
      expect(phone1.equals(phone2)).toBe(true)
    })

    it('should return false for different phone numbers', () => {
      // Arrange
      const phone1 = PhoneNumber.create('01012345678').getValue()
      const phone2 = PhoneNumber.create('01087654321').getValue()

      // Act & Assert
      expect(phone1.equals(phone2)).toBe(false)
    })
  })

  describe('PhoneNumber.mask', () => {
    it('should mask middle digits', () => {
      // Arrange
      const phone = PhoneNumber.create('01012345678').getValue()

      // Act
      const masked = phone.mask()

      // Assert
      expect(masked).toBe('010-****-5678')
    })
  })
})
