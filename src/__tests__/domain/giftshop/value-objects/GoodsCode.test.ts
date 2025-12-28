/**
 * GoodsCode Value Object 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 *
 * 기프티쇼 상품 코드를 나타내는 값 객체
 */

import { GoodsCode } from '@/domain/giftshop/value-objects/GoodsCode'
import { ValidationError } from '@/domain/errors'

describe('GoodsCode Value Object', () => {
  describe('GoodsCode.create', () => {
    it('should create GoodsCode with valid code', () => {
      // Arrange
      const validCode = 'G00001234567'

      // Act
      const result = GoodsCode.create(validCode)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(validCode)
    })

    it('should create GoodsCode with numeric code', () => {
      // Arrange
      const numericCode = '1234567890'

      // Act
      const result = GoodsCode.create(numericCode)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(numericCode)
    })

    it('should create GoodsCode with alphanumeric code', () => {
      // Arrange
      const alphanumericCode = 'GIFT2024ABC123'

      // Act
      const result = GoodsCode.create(alphanumericCode)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(alphanumericCode)
    })

    it('should fail for empty string', () => {
      // Arrange & Act
      const result = GoodsCode.create('')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for whitespace only string', () => {
      // Arrange & Act
      const result = GoodsCode.create('   ')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for code with special characters', () => {
      // Arrange & Act
      const result = GoodsCode.create('GIFT@#$%')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for code that is too long (> 50 chars)', () => {
      // Arrange - 51 characters
      const longCode = 'A'.repeat(51)

      // Act
      const result = GoodsCode.create(longCode)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should trim leading and trailing whitespace', () => {
      // Arrange
      const codeWithSpaces = '  G00001234567  '

      // Act
      const result = GoodsCode.create(codeWithSpaces)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe('G00001234567')
    })
  })

  describe('GoodsCode.fromTrustedSource', () => {
    it('should create GoodsCode from trusted source without validation', () => {
      // Arrange - simulating DB result
      const dbGoodsCode = 'G00001234567'

      // Act
      const goodsCode = GoodsCode.fromTrustedSource(dbGoodsCode)

      // Assert
      expect(goodsCode.value).toBe(dbGoodsCode)
    })
  })

  describe('GoodsCode.equals', () => {
    it('should return true for same code', () => {
      // Arrange
      const code1 = GoodsCode.create('G00001234567').getValue()
      const code2 = GoodsCode.create('G00001234567').getValue()

      // Act & Assert
      expect(code1.equals(code2)).toBe(true)
    })

    it('should return false for different codes', () => {
      // Arrange
      const code1 = GoodsCode.create('G00001234567').getValue()
      const code2 = GoodsCode.create('G00007654321').getValue()

      // Act & Assert
      expect(code1.equals(code2)).toBe(false)
    })

    it('should be case sensitive', () => {
      // Arrange
      const code1 = GoodsCode.create('GOODS123').getValue()
      const code2 = GoodsCode.create('goods123').getValue()

      // Act & Assert
      expect(code1.equals(code2)).toBe(false)
    })
  })

  describe('GoodsCode serialization', () => {
    it('should serialize to string', () => {
      // Arrange
      const code = GoodsCode.create('G00001234567').getValue()

      // Act
      const str = code.toString()

      // Assert
      expect(str).toBe('G00001234567')
    })

    it('should serialize to JSON', () => {
      // Arrange
      const code = GoodsCode.create('G00001234567').getValue()

      // Act
      const json = JSON.stringify({ code })

      // Assert
      expect(json).toContain('G00001234567')
    })
  })
})
