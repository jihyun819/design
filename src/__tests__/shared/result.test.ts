/**
 * Result Monad 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors'

describe('Result Monad', () => {
  describe('Result.ok', () => {
    it('should create a successful Result with value', () => {
      // Arrange & Act
      const result = Result.ok<number>(42)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.isErr()).toBe(false)
    })

    it('should allow accessing value via getValue', () => {
      // Arrange
      const value = { name: 'test', id: 1 }

      // Act
      const result = Result.ok(value)

      // Assert
      expect(result.getValue()).toEqual(value)
    })

    it('should throw when accessing error on Ok result', () => {
      // Arrange
      const result = Result.ok<number>(42)

      // Act & Assert
      expect(() => result.getError()).toThrow()
    })
  })

  describe('Result.err', () => {
    it('should create a failed Result with error', () => {
      // Arrange
      const error = new ValidationError('Invalid input')

      // Act
      const result = Result.err<number, ValidationError>(error)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.isOk()).toBe(false)
    })

    it('should allow accessing error via getError', () => {
      // Arrange
      const error = new ValidationError('Test error', 'field')

      // Act
      const result = Result.err<string, ValidationError>(error)

      // Assert
      expect(result.getError()).toBe(error)
      expect(result.getError().message).toBe('Test error')
    })

    it('should throw when accessing value on Err result', () => {
      // Arrange
      const result = Result.err<number, ValidationError>(new ValidationError('Error'))

      // Act & Assert
      expect(() => result.getValue()).toThrow()
    })
  })

  describe('Result.map', () => {
    it('should transform value when Ok', () => {
      // Arrange
      const result = Result.ok<number>(5)

      // Act
      const mapped = result.map((x) => x * 2)

      // Assert
      expect(mapped.isOk()).toBe(true)
      expect(mapped.getValue()).toBe(10)
    })

    it('should not transform and preserve error when Err', () => {
      // Arrange
      const error = new ValidationError('Error')
      const result = Result.err<number, ValidationError>(error)

      // Act
      const mapped = result.map((x) => x * 2)

      // Assert
      expect(mapped.isErr()).toBe(true)
      expect(mapped.getError()).toBe(error)
    })

    it('should chain multiple maps', () => {
      // Arrange
      const result = Result.ok<number>(5)

      // Act
      const mapped = result
        .map((x) => x * 2)
        .map((x) => x + 1)
        .map((x) => x.toString())

      // Assert
      expect(mapped.getValue()).toBe('11')
    })
  })

  describe('Result.flatMap', () => {
    it('should chain Result-returning functions when Ok', () => {
      // Arrange
      const result = Result.ok<number>(5)
      const double = (x: number): Result<number, ValidationError> => Result.ok(x * 2)

      // Act
      const flatMapped = result.flatMap(double)

      // Assert
      expect(flatMapped.isOk()).toBe(true)
      expect(flatMapped.getValue()).toBe(10)
    })

    it('should short-circuit when Err', () => {
      // Arrange
      const error = new ValidationError('Initial error')
      const result = Result.err<number, ValidationError>(error)
      const double = (x: number): Result<number, ValidationError> => Result.ok(x * 2)

      // Act
      const flatMapped = result.flatMap(double)

      // Assert
      expect(flatMapped.isErr()).toBe(true)
      expect(flatMapped.getError()).toBe(error)
    })

    it('should propagate error from inner Result', () => {
      // Arrange
      const result = Result.ok<number>(5)
      const failingFn = (_x: number): Result<number, ValidationError> =>
        Result.err(new ValidationError('Inner error'))

      // Act
      const flatMapped = result.flatMap(failingFn)

      // Assert
      expect(flatMapped.isErr()).toBe(true)
      expect(flatMapped.getError().message).toBe('Inner error')
    })
  })

  describe('Result.unwrapOr', () => {
    it('should return value when Ok', () => {
      // Arrange
      const result = Result.ok<number>(42)

      // Act
      const value = result.unwrapOr(0)

      // Assert
      expect(value).toBe(42)
    })

    it('should return default when Err', () => {
      // Arrange
      const result = Result.err<number, ValidationError>(new ValidationError('Error'))

      // Act
      const value = result.unwrapOr(0)

      // Assert
      expect(value).toBe(0)
    })
  })

  describe('Result.match', () => {
    it('should call ok handler when Ok', () => {
      // Arrange
      const result = Result.ok<number>(42)

      // Act
      const matched = result.match({
        ok: (v) => `Value: ${v}`,
        err: (e) => `Error: ${e.message}`,
      })

      // Assert
      expect(matched).toBe('Value: 42')
    })

    it('should call err handler when Err', () => {
      // Arrange
      const result = Result.err<number, ValidationError>(new ValidationError('Test error'))

      // Act
      const matched = result.match({
        ok: (v) => `Value: ${v}`,
        err: (e) => `Error: ${e.message}`,
      })

      // Assert
      expect(matched).toBe('Error: Test error')
    })
  })

  describe('ServiceResponse 호환', () => {
    it('should convert Ok to ServiceResponse', () => {
      // Arrange
      const result = Result.ok({ id: 1, name: 'test' })

      // Act
      const serviceResponse = result.toServiceResponse()

      // Assert
      expect(serviceResponse.success).toBe(true)
      expect(serviceResponse.data).toEqual({ id: 1, name: 'test' })
      expect(serviceResponse.error).toBeUndefined()
    })

    it('should convert Err to ServiceResponse', () => {
      // Arrange
      const result = Result.err<{ id: number }, ValidationError>(
        new ValidationError('Validation failed')
      )

      // Act
      const serviceResponse = result.toServiceResponse()

      // Assert
      expect(serviceResponse.success).toBe(false)
      expect(serviceResponse.data).toBeUndefined()
      expect(serviceResponse.error).toBe('Validation failed')
    })

    it('should create Result from successful ServiceResponse', () => {
      // Arrange
      const serviceResponse = {
        success: true as const,
        data: { id: 1, name: 'test' },
      }

      // Act
      const result = Result.fromServiceResponse(serviceResponse)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue()).toEqual({ id: 1, name: 'test' })
    })

    it('should create Result from failed ServiceResponse', () => {
      // Arrange
      const serviceResponse = {
        success: false as const,
        error: 'Something went wrong',
      }

      // Act
      const result = Result.fromServiceResponse<{ id: number }>(serviceResponse)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe('Something went wrong')
    })
  })

  describe('Result.combine', () => {
    it('should combine all Ok results into array', () => {
      // Arrange
      const results = [
        Result.ok<number>(1),
        Result.ok<number>(2),
        Result.ok<number>(3),
      ]

      // Act
      const combined = Result.combine(results)

      // Assert
      expect(combined.isOk()).toBe(true)
      expect(combined.getValue()).toEqual([1, 2, 3])
    })

    it('should return first Err when any result fails', () => {
      // Arrange
      const error = new ValidationError('Second failed')
      const results = [
        Result.ok<number>(1),
        Result.err<number, ValidationError>(error),
        Result.ok<number>(3),
      ]

      // Act
      const combined = Result.combine(results)

      // Assert
      expect(combined.isErr()).toBe(true)
      expect(combined.getError()).toBe(error)
    })

    it('should return Ok with empty array for empty input', () => {
      // Arrange
      const results: Result<number, ValidationError>[] = []

      // Act
      const combined = Result.combine(results)

      // Assert
      expect(combined.isOk()).toBe(true)
      expect(combined.getValue()).toEqual([])
    })
  })

  describe('Result.mapErr', () => {
    it('should transform error when Err', () => {
      // Arrange
      const result = Result.err<number, string>('original error')

      // Act
      const mapped = result.mapErr((e) => new ValidationError(e))

      // Assert
      expect(mapped.isErr()).toBe(true)
      expect(mapped.getError()).toBeInstanceOf(ValidationError)
      expect(mapped.getError().message).toBe('original error')
    })

    it('should not transform and preserve value when Ok', () => {
      // Arrange
      const result = Result.ok<number, string>(42)

      // Act
      const mapped = result.mapErr((e) => new ValidationError(e))

      // Assert
      expect(mapped.isOk()).toBe(true)
      expect(mapped.getValue()).toBe(42)
    })
  })
})
