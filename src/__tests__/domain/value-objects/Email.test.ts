/**
 * Email Value Object 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { Email } from '@/domain/value-objects/Email'
import { ValidationError } from '@/domain/errors'

describe('Email Value Object', () => {
  describe('Email.create', () => {
    it('should create Email with valid email address', () => {
      // Arrange & Act
      const result = Email.create('user@example.com')

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe('user@example.com')
    })

    it('should handle email with subdomain', () => {
      // Arrange & Act
      const result = Email.create('user@mail.example.com')

      // Assert
      expect(result.isOk()).toBe(true)
    })

    it('should handle email with plus sign', () => {
      // Arrange & Act
      const result = Email.create('user+tag@gmail.com')

      // Assert
      expect(result.isOk()).toBe(true)
    })

    it('should handle email with dots in local part', () => {
      // Arrange & Act
      const result = Email.create('user.name@example.com')

      // Assert
      expect(result.isOk()).toBe(true)
    })

    it('should fail for email without @', () => {
      // Arrange & Act
      const result = Email.create('userexample.com')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for email without domain', () => {
      // Arrange & Act
      const result = Email.create('user@')

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should fail for email without local part', () => {
      // Arrange & Act
      const result = Email.create('@example.com')

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should fail for empty string', () => {
      // Arrange & Act
      const result = Email.create('')

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should normalize email to lowercase', () => {
      // Arrange & Act
      const result = Email.create('User@EXAMPLE.COM')

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe('user@example.com')
    })

    it('should trim whitespace', () => {
      // Arrange & Act
      const result = Email.create('  user@example.com  ')

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe('user@example.com')
    })
  })

  describe('Email.equals', () => {
    it('should return true for same email', () => {
      // Arrange
      const email1 = Email.create('user@example.com').getValue()
      const email2 = Email.create('user@example.com').getValue()

      // Act & Assert
      expect(email1.equals(email2)).toBe(true)
    })

    it('should return true for same email with different case', () => {
      // Arrange
      const email1 = Email.create('user@example.com').getValue()
      const email2 = Email.create('USER@EXAMPLE.COM').getValue()

      // Act & Assert
      expect(email1.equals(email2)).toBe(true)
    })

    it('should return false for different emails', () => {
      // Arrange
      const email1 = Email.create('user1@example.com').getValue()
      const email2 = Email.create('user2@example.com').getValue()

      // Act & Assert
      expect(email1.equals(email2)).toBe(false)
    })
  })

  describe('Email.domain', () => {
    it('should extract domain from email', () => {
      // Arrange
      const email = Email.create('user@example.com').getValue()

      // Act
      const domain = email.domain

      // Assert
      expect(domain).toBe('example.com')
    })
  })

  describe('Email.localPart', () => {
    it('should extract local part from email', () => {
      // Arrange
      const email = Email.create('user@example.com').getValue()

      // Act
      const localPart = email.localPart

      // Assert
      expect(localPart).toBe('user')
    })
  })

  describe('Email.mask', () => {
    it('should mask email for privacy', () => {
      // Arrange
      const email = Email.create('username@example.com').getValue()

      // Act
      const masked = email.mask()

      // Assert
      expect(masked).toContain('***')
      expect(masked).toContain('@example.com')
    })
  })
})
