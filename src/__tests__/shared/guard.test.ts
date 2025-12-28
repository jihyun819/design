/**
 * Guard 유틸리티 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { Guard } from '@/shared/guard'
import { ValidationError } from '@/domain/errors'

describe('Guard Utilities', () => {
  describe('Guard.againstNullOrUndefined', () => {
    it('should return Ok when value is defined', () => {
      // Arrange
      const value = 'hello'

      // Act
      const result = Guard.againstNullOrUndefined(value, 'testField')

      // Assert
      expect(result.isOk()).toBe(true)
    })

    it('should return Err when value is null', () => {
      // Arrange
      const value = null

      // Act
      const result = Guard.againstNullOrUndefined(value, 'testField')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
      expect(result.getError().message).toContain('testField')
    })

    it('should return Err when value is undefined', () => {
      // Arrange
      const value = undefined

      // Act
      const result = Guard.againstNullOrUndefined(value, 'testField')

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should allow falsy values like 0 and empty string', () => {
      // Arrange & Act & Assert
      expect(Guard.againstNullOrUndefined(0, 'number').isOk()).toBe(true)
      expect(Guard.againstNullOrUndefined('', 'string').isOk()).toBe(true)
      expect(Guard.againstNullOrUndefined(false, 'boolean').isOk()).toBe(true)
    })
  })

  describe('Guard.againstEmpty', () => {
    it('should return Ok when string is not empty', () => {
      // Arrange
      const value = 'hello'

      // Act
      const result = Guard.againstEmpty(value, 'testField')

      // Assert
      expect(result.isOk()).toBe(true)
    })

    it('should return Err when string is empty', () => {
      // Arrange
      const value = ''

      // Act
      const result = Guard.againstEmpty(value, 'testField')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should return Err when string is only whitespace', () => {
      // Arrange
      const value = '   '

      // Act
      const result = Guard.againstEmpty(value, 'testField')

      // Assert
      expect(result.isErr()).toBe(true)
    })
  })

  describe('Guard.inRange', () => {
    it('should return Ok when number is in range', () => {
      // Arrange
      const value = 5

      // Act
      const result = Guard.inRange(value, 1, 10, 'testField')

      // Assert
      expect(result.isOk()).toBe(true)
    })

    it('should return Ok when number equals min', () => {
      // Arrange
      const value = 1

      // Act
      const result = Guard.inRange(value, 1, 10, 'testField')

      // Assert
      expect(result.isOk()).toBe(true)
    })

    it('should return Ok when number equals max', () => {
      // Arrange
      const value = 10

      // Act
      const result = Guard.inRange(value, 1, 10, 'testField')

      // Assert
      expect(result.isOk()).toBe(true)
    })

    it('should return Err when number is below min', () => {
      // Arrange
      const value = 0

      // Act
      const result = Guard.inRange(value, 1, 10, 'testField')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should return Err when number is above max', () => {
      // Arrange
      const value = 11

      // Act
      const result = Guard.inRange(value, 1, 10, 'testField')

      // Assert
      expect(result.isErr()).toBe(true)
    })
  })

  describe('Guard.isValidEmail', () => {
    it('should return Ok for valid email', () => {
      // Arrange
      const validEmails = [
        'test@example.com',
        'user.name@domain.co.kr',
        'user+tag@gmail.com',
      ]

      // Act & Assert
      validEmails.forEach((email) => {
        expect(Guard.isValidEmail(email).isOk()).toBe(true)
      })
    })

    it('should return Err for invalid email', () => {
      // Arrange
      const invalidEmails = [
        'invalid',
        '@domain.com',
        'user@',
        'user@.com',
        '',
      ]

      // Act & Assert
      invalidEmails.forEach((email) => {
        expect(Guard.isValidEmail(email).isErr()).toBe(true)
      })
    })
  })

  describe('Guard.isValidPhoneNumber', () => {
    it('should return Ok for valid Korean phone numbers', () => {
      // Arrange
      const validPhones = [
        '01012345678',
        '01123456789',
        '01098765432',
      ]

      // Act & Assert
      validPhones.forEach((phone) => {
        expect(Guard.isValidPhoneNumber(phone).isOk()).toBe(true)
      })
    })

    it('should return Err for invalid phone numbers', () => {
      // Arrange
      const invalidPhones = [
        '010-1234-5678',  // 하이픈 포함
        '02-1234-5678',   // 지역번호
        '01012345',       // 너무 짧음
        '',
      ]

      // Act & Assert
      invalidPhones.forEach((phone) => {
        expect(Guard.isValidPhoneNumber(phone).isErr()).toBe(true)
      })
    })
  })

  describe('Guard.combine', () => {
    it('should return Ok when all guards pass', () => {
      // Arrange
      const guards = [
        Guard.againstNullOrUndefined('value', 'field1'),
        Guard.againstEmpty('hello', 'field2'),
        Guard.inRange(5, 1, 10, 'field3'),
      ]

      // Act
      const result = Guard.combine(guards)

      // Assert
      expect(result.isOk()).toBe(true)
    })

    it('should return first Err when any guard fails', () => {
      // Arrange
      const guards = [
        Guard.againstNullOrUndefined('value', 'field1'),
        Guard.againstEmpty('', 'field2'),  // This will fail
        Guard.inRange(5, 1, 10, 'field3'),
      ]

      // Act
      const result = Guard.combine(guards)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('field2')
    })

    it('should return Ok for empty guards array', () => {
      // Arrange
      const guards: ReturnType<typeof Guard.againstNullOrUndefined>[] = []

      // Act
      const result = Guard.combine(guards)

      // Assert
      expect(result.isOk()).toBe(true)
    })
  })

  describe('Guard.isPositive', () => {
    it('should return Ok for positive numbers', () => {
      // Arrange & Act & Assert
      expect(Guard.isPositive(1, 'amount').isOk()).toBe(true)
      expect(Guard.isPositive(100, 'amount').isOk()).toBe(true)
      expect(Guard.isPositive(0.01, 'amount').isOk()).toBe(true)
    })

    it('should return Err for zero', () => {
      // Arrange & Act
      const result = Guard.isPositive(0, 'amount')

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should return Err for negative numbers', () => {
      // Arrange & Act
      const result = Guard.isPositive(-1, 'amount')

      // Assert
      expect(result.isErr()).toBe(true)
    })
  })

  describe('Guard.isNonNegative', () => {
    it('should return Ok for zero and positive numbers', () => {
      // Arrange & Act & Assert
      expect(Guard.isNonNegative(0, 'balance').isOk()).toBe(true)
      expect(Guard.isNonNegative(100, 'balance').isOk()).toBe(true)
    })

    it('should return Err for negative numbers', () => {
      // Arrange & Act
      const result = Guard.isNonNegative(-1, 'balance')

      // Assert
      expect(result.isErr()).toBe(true)
    })
  })

  describe('Guard.hasMinLength', () => {
    it('should return Ok when string meets min length', () => {
      // Arrange & Act & Assert
      expect(Guard.hasMinLength('hello', 5, 'name').isOk()).toBe(true)
      expect(Guard.hasMinLength('hello world', 5, 'name').isOk()).toBe(true)
    })

    it('should return Err when string is too short', () => {
      // Arrange & Act
      const result = Guard.hasMinLength('hi', 5, 'name')

      // Assert
      expect(result.isErr()).toBe(true)
    })
  })

  describe('Guard.hasMaxLength', () => {
    it('should return Ok when string is within max length', () => {
      // Arrange & Act & Assert
      expect(Guard.hasMaxLength('hello', 10, 'name').isOk()).toBe(true)
      expect(Guard.hasMaxLength('hi', 10, 'name').isOk()).toBe(true)
    })

    it('should return Err when string exceeds max length', () => {
      // Arrange & Act
      const result = Guard.hasMaxLength('hello world', 5, 'name')

      // Assert
      expect(result.isErr()).toBe(true)
    })
  })
})
