/**
 * UserId Value Object 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { UserId } from '@/domain/value-objects/UserId'
import { ValidationError } from '@/domain/errors'

describe('UserId Value Object', () => {
  describe('UserId.create', () => {
    it('should create UserId with valid UUID', () => {
      // Arrange
      const validUUID = '123e4567-e89b-12d3-a456-426614174000'

      // Act
      const result = UserId.create(validUUID)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(validUUID)
    })

    it('should create UserId with uppercase UUID', () => {
      // Arrange
      const upperUUID = '123E4567-E89B-12D3-A456-426614174000'

      // Act
      const result = UserId.create(upperUUID)

      // Assert
      expect(result.isOk()).toBe(true)
    })

    it('should fail for non-UUID string', () => {
      // Arrange & Act
      const result = UserId.create('not-a-uuid')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for empty string', () => {
      // Arrange & Act
      const result = UserId.create('')

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should fail for UUID without hyphens', () => {
      // Arrange & Act
      const result = UserId.create('123e4567e89b12d3a456426614174000')

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should fail for UUID with wrong version', () => {
      // Arrange - Version position should have 1-5
      const result = UserId.create('123e4567-e89b-62d3-a456-426614174000')

      // Assert
      expect(result.isErr()).toBe(true)
    })
  })

  describe('UserId.equals', () => {
    it('should return true for same UUID', () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000'
      const id1 = UserId.create(uuid).getValue()
      const id2 = UserId.create(uuid).getValue()

      // Act & Assert
      expect(id1.equals(id2)).toBe(true)
    })

    it('should return true for same UUID with different case', () => {
      // Arrange
      const id1 = UserId.create('123e4567-e89b-12d3-a456-426614174000').getValue()
      const id2 = UserId.create('123E4567-E89B-12D3-A456-426614174000').getValue()

      // Act & Assert
      expect(id1.equals(id2)).toBe(true)
    })

    it('should return false for different UUIDs', () => {
      // Arrange
      const id1 = UserId.create('123e4567-e89b-12d3-a456-426614174000').getValue()
      const id2 = UserId.create('550e8400-e29b-41d4-a716-446655440000').getValue()

      // Act & Assert
      expect(id1.equals(id2)).toBe(false)
    })
  })

  describe('UserId.fromString (deprecated)', () => {
    it('should create UserId from string without validation for trusted sources', () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000'

      // Act
      const userId = UserId.fromString(uuid)

      // Assert
      expect(userId.value).toBe(uuid)
    })
  })

  describe('UserId.fromTrustedSource', () => {
    it('should create UserId from trusted source without validation', () => {
      // Arrange - simulating DB result
      const dbUserId = '123e4567-e89b-12d3-a456-426614174000'

      // Act
      const userId = UserId.fromTrustedSource(dbUserId)

      // Assert
      expect(userId.value).toBe(dbUserId)
    })

    it('should normalize to lowercase', () => {
      // Arrange
      const upperUUID = '123E4567-E89B-12D3-A456-426614174000'

      // Act
      const userId = UserId.fromTrustedSource(upperUUID)

      // Assert
      expect(userId.value).toBe(upperUUID.toLowerCase())
    })
  })

  describe('UserId serialization', () => {
    it('should serialize to string', () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000'
      const userId = UserId.create(uuid).getValue()

      // Act
      const str = userId.toString()

      // Assert
      expect(str).toBe(uuid)
    })

    it('should serialize to JSON', () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000'
      const userId = UserId.create(uuid).getValue()

      // Act
      const json = JSON.stringify({ userId })

      // Assert
      expect(json).toContain(uuid)
    })
  })
})
