/**
 * AdminDeductPointsUseCase 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { AdminDeductPointsUseCase } from '@/application/admin/points/usecases/AdminDeductPointsUseCase'
import { DeductPointsUseCase, DeductPointsOutput } from '@/application/points/usecases/DeductPointsUseCase'
import { Result } from '@/shared/result'
import { ValidationError, DomainError, InfrastructureError } from '@/domain/errors/DomainError'
import { InsufficientPointsError } from '@/domain/points'

describe('AdminDeductPointsUseCase', () => {
  // Mocks
  let mockBaseUseCase: jest.Mocked<DeductPointsUseCase>
  let useCase: AdminDeductPointsUseCase

  // Test fixtures
  const validInput = {
    userId: '123e4567-e89b-12d3-a456-426614174000',
    amount: 500,
    reason: '테스트 회수',
    adminId: 'admin_user',
  }

  const mockOutput: DeductPointsOutput = {
    transactionId: 'tx-12345',
    userId: validInput.userId,
    amount: -500,
    newBalance: 4500,
    description: '[관리자 회수] 테스트 회수',
  }

  beforeEach(() => {
    mockBaseUseCase = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<DeductPointsUseCase>

    useCase = new AdminDeductPointsUseCase(mockBaseUseCase)
  })

  describe('execute', () => {
    it('should call base use case with correct parameters', async () => {
      // Arrange
      mockBaseUseCase.execute.mockResolvedValue(Result.ok(mockOutput))

      // Act
      await useCase.execute(validInput)

      // Assert
      expect(mockBaseUseCase.execute).toHaveBeenCalledWith({
        userId: validInput.userId,
        amount: validInput.amount,
        transactionType: 'adjustment',
        referenceType: 'admin_adjustment',
        description: `[관리자 회수] ${validInput.reason}`,
        metadata: {
          admin_id: validInput.adminId,
          reason: validInput.reason,
        },
      })
    })

    it('should return Ok with output on success', async () => {
      // Arrange
      mockBaseUseCase.execute.mockResolvedValue(Result.ok(mockOutput))

      // Act
      const result = await useCase.execute(validInput)

      // Assert
      expect(result.isOk()).toBe(true)
      const output = result.getValue()
      expect(output.transactionId).toBe('tx-12345')
      expect(output.newBalance).toBe(4500)
      expect(output.amount).toBe(-500) // 음수
    })

    it('should include admin_id in metadata', async () => {
      // Arrange
      mockBaseUseCase.execute.mockResolvedValue(Result.ok(mockOutput))

      // Act
      await useCase.execute(validInput)

      // Assert
      const calledWith = mockBaseUseCase.execute.mock.calls[0][0]
      expect(calledWith.metadata).toEqual({
        admin_id: 'admin_user',
        reason: '테스트 회수',
      })
    })

    it('should format description with [관리자 회수] prefix', async () => {
      // Arrange
      mockBaseUseCase.execute.mockResolvedValue(Result.ok(mockOutput))
      const input = { ...validInput, reason: '오류 정정' }

      // Act
      await useCase.execute(input)

      // Assert
      const calledWith = mockBaseUseCase.execute.mock.calls[0][0]
      expect(calledWith.description).toBe('[관리자 회수] 오류 정정')
    })

    it('should use adjustment transaction type', async () => {
      // Arrange
      mockBaseUseCase.execute.mockResolvedValue(Result.ok(mockOutput))

      // Act
      await useCase.execute(validInput)

      // Assert
      const calledWith = mockBaseUseCase.execute.mock.calls[0][0]
      expect(calledWith.transactionType).toBe('adjustment')
    })
  })

  describe('error handling', () => {
    it('should propagate insufficient points error from base use case', async () => {
      // Arrange
      const insufficientError = new InsufficientPointsError(100, 500)
      mockBaseUseCase.execute.mockResolvedValue(Result.err(insufficientError))

      // Act
      const result = await useCase.execute(validInput)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(InsufficientPointsError)
    })

    it('should propagate validation errors from base use case', async () => {
      // Arrange
      const validationError = ValidationError.invalidField('amount', '음수는 허용되지 않습니다')
      mockBaseUseCase.execute.mockResolvedValue(Result.err(validationError))

      // Act
      const result = await useCase.execute({ ...validInput, amount: -100 })

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should propagate domain errors from base use case', async () => {
      // Arrange
      const domainError = InfrastructureError.businessError('User not found')
      mockBaseUseCase.execute.mockResolvedValue(Result.err(domainError))

      // Act
      const result = await useCase.execute(validInput)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(DomainError)
    })
  })

  describe('type safety', () => {
    it('should return AdminDeductPointsOutput type', async () => {
      // Arrange
      mockBaseUseCase.execute.mockResolvedValue(Result.ok(mockOutput))

      // Act
      const result = await useCase.execute(validInput)

      // Assert
      expect(result.isOk()).toBe(true)
      const output = result.getValue()
      expect(typeof output.transactionId).toBe('string')
      expect(typeof output.newBalance).toBe('number')
      expect(typeof output.amount).toBe('number')
    })
  })
})
