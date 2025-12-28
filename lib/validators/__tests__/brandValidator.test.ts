/**
 * brandValidator 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import {
  validateBrandInput,
  validateBrandUpdateInput,
  CreateBrandInput,
  UpdateBrandInput,
} from '../brandValidator'

describe('validateBrandInput', () => {
  describe('유효한 입력', () => {
    it('should return Ok with valid brand_name and category', () => {
      // Arrange
      const input = {
        brand_name: '스타벅스',
        category: 'coffee',
      }

      // Act
      const result = validateBrandInput(input)

      // Assert
      expect(result.isOk()).toBe(true)
      const value = result.getValue()
      expect(value.brandName).toBe('스타벅스')
      expect(value.category).toBe('coffee')
      expect(value.brandCode).toBeUndefined()
    })

    it('should return Ok with brand_code included', () => {
      // Arrange
      const input = {
        brand_name: 'CU',
        brand_code: 'CU001',
        category: 'convenience',
      }

      // Act
      const result = validateBrandInput(input)

      // Assert
      expect(result.isOk()).toBe(true)
      const value = result.getValue()
      expect(value.brandName).toBe('CU')
      expect(value.brandCode).toBe('CU001')
      expect(value.category).toBe('convenience')
    })

    it('should accept all valid categories', () => {
      // Arrange
      const validCategories = [
        'coffee', 'convenience', 'chicken', 'pizza',
        'bakery', 'icecream', 'restaurant', 'etc'
      ]

      // Act & Assert
      validCategories.forEach(category => {
        const result = validateBrandInput({
          brand_name: 'Test Brand',
          category,
        })
        expect(result.isOk()).toBe(true)
        expect(result.getValue().category).toBe(category)
      })
    })
  })

  describe('필수 필드 누락', () => {
    it('should return Err when brand_name is missing', () => {
      // Arrange
      const input = {
        category: 'coffee',
      }

      // Act
      const result = validateBrandInput(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe('브랜드명은 필수입니다')
    })

    it('should return Err when brand_name is empty string', () => {
      // Arrange
      const input = {
        brand_name: '',
        category: 'coffee',
      }

      // Act
      const result = validateBrandInput(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe('브랜드명은 필수입니다')
    })

    it('should return Err when category is missing', () => {
      // Arrange
      const input = {
        brand_name: '스타벅스',
      }

      // Act
      const result = validateBrandInput(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe('유효하지 않은 카테고리입니다')
    })
  })

  describe('잘못된 카테고리', () => {
    it('should return Err for invalid category', () => {
      // Arrange
      const input = {
        brand_name: '스타벅스',
        category: 'invalid_category',
      }

      // Act
      const result = validateBrandInput(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe('유효하지 않은 카테고리입니다')
    })

    it('should return Err when category is "all"', () => {
      // Arrange - 'all' is only for filtering, not for brand creation
      const input = {
        brand_name: '스타벅스',
        category: 'all',
      }

      // Act
      const result = validateBrandInput(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe('유효하지 않은 카테고리입니다')
    })
  })

  describe('타입 오류', () => {
    it('should return Err when input is null', () => {
      // Act
      const result = validateBrandInput(null)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe('잘못된 요청입니다')
    })

    it('should return Err when input is undefined', () => {
      // Act
      const result = validateBrandInput(undefined)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe('잘못된 요청입니다')
    })

    it('should return Err when input is not an object', () => {
      // Act
      const result = validateBrandInput('string')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe('잘못된 요청입니다')
    })

    it('should return Err when brand_name is not a string', () => {
      // Arrange
      const input = {
        brand_name: 123,
        category: 'coffee',
      }

      // Act
      const result = validateBrandInput(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe('브랜드명은 필수입니다')
    })
  })

  describe('타입 안정성', () => {
    it('should return CreateBrandInput type on success', () => {
      // Arrange
      const input = {
        brand_name: '테스트 브랜드',
        brand_code: 'TEST001',
        category: 'coffee',
      }

      // Act
      const result = validateBrandInput(input)

      // Assert - Type checking
      expect(result.isOk()).toBe(true)
      const value: CreateBrandInput = result.getValue()
      expect(typeof value.brandName).toBe('string')
      expect(typeof value.category).toBe('string')
      expect(value.brandCode === undefined || typeof value.brandCode === 'string').toBe(true)
    })
  })
})

describe('validateBrandUpdateInput', () => {
  describe('유효한 입력', () => {
    it('should return Ok with valid update data including is_active', () => {
      // Arrange
      const input = {
        brand_name: '스타벅스 코리아',
        category: 'coffee',
        is_active: true,
      }

      // Act
      const result = validateBrandUpdateInput(input)

      // Assert
      expect(result.isOk()).toBe(true)
      const value = result.getValue()
      expect(value.brandName).toBe('스타벅스 코리아')
      expect(value.category).toBe('coffee')
      expect(value.isActive).toBe(true)
    })

    it('should return Ok with is_active false', () => {
      // Arrange
      const input = {
        brand_name: 'CU',
        brand_code: 'CU001',
        category: 'convenience',
        is_active: false,
      }

      // Act
      const result = validateBrandUpdateInput(input)

      // Assert
      expect(result.isOk()).toBe(true)
      const value = result.getValue()
      expect(value.brandName).toBe('CU')
      expect(value.brandCode).toBe('CU001')
      expect(value.category).toBe('convenience')
      expect(value.isActive).toBe(false)
    })

    it('should default is_active to true when not provided', () => {
      // Arrange
      const input = {
        brand_name: '테스트 브랜드',
        category: 'bakery',
      }

      // Act
      const result = validateBrandUpdateInput(input)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().isActive).toBe(true)
    })
  })

  describe('필수 필드 누락', () => {
    it('should return Err when brand_name is missing', () => {
      // Arrange
      const input = {
        category: 'coffee',
        is_active: true,
      }

      // Act
      const result = validateBrandUpdateInput(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe('브랜드명은 필수입니다')
    })

    it('should return Err when category is missing', () => {
      // Arrange
      const input = {
        brand_name: '스타벅스',
        is_active: true,
      }

      // Act
      const result = validateBrandUpdateInput(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe('유효하지 않은 카테고리입니다')
    })
  })

  describe('타입 안정성', () => {
    it('should return UpdateBrandInput type on success', () => {
      // Arrange
      const input = {
        brand_name: '테스트 브랜드',
        brand_code: 'TEST001',
        category: 'coffee',
        is_active: false,
      }

      // Act
      const result = validateBrandUpdateInput(input)

      // Assert - Type checking
      expect(result.isOk()).toBe(true)
      const value: UpdateBrandInput = result.getValue()
      expect(typeof value.brandName).toBe('string')
      expect(typeof value.category).toBe('string')
      expect(typeof value.isActive).toBe('boolean')
    })
  })
})
