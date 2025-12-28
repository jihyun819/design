/**
 * AdminGrantPointsUseCase 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { AdminGrantPointsUseCase } from '@/application/admin/points/usecases/AdminGrantPointsUseCase'
import { GrantPointsUseCase, GrantPointsOutput } from '@/application/points/usecases/GrantPointsUseCase'
import { Result } from '@/shared/result'
import { ValidationError, DomainError, InfrastructureError } from '@/domain/errors/DomainError'

describe('AdminGrantPointsUseCase', () => {
  // Mocks
  let mockBaseUseCase: jest.Mocked<GrantPointsUseCase>
  let useCase: AdminGrantPointsUseCase

  // Test fixtures
  const validInput = {
    userId: '123e4567-e89b-12d3-a456-426614174000',
    amount: 1000,
    reason: '테스트 지급',
    adminId: 'admin_user',
  }

  const mockOutput: GrantPointsOutput = {
    transactionId: 'tx-12345',
    userId: validInput.userId,
    amount: validInput.amount,
    newBalance: 5000,
    description: '[관리자 지급] 테스트 지급',
  }

  beforeEach(() => {
    mockBaseUseCase = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<GrantPointsUseCase>

    useCase = new AdminGrantPointsUseCase(mockBaseUseCase)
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
        transactionType: 'admin_grant',
        description: `[관리자 지급] ${validInput.reason}`,
        metadata: {
          admin_id: validInput.adminId,
          reason: validInput.reason,
        },
        skipDuplicateCheck: true,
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
      expect(output.newBalance).toBe(5000)
      expect(output.amount).toBe(1000)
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
        reason: '테스트 지급',
      })
    })

    it('should format description with [관리자 지급] prefix', async () => {
      // Arrange
      mockBaseUseCase.execute.mockResolvedValue(Result.ok(mockOutput))
      const input = { ...validInput, reason: '이벤트 보상' }

      // Act
      await useCase.execute(input)

      // Assert
      const calledWith = mockBaseUseCase.execute.mock.calls[0][0]
      expect(calledWith.description).toBe('[관리자 지급] 이벤트 보상')
    })

    it('should skip duplicate check for admin grants', async () => {
      // Arrange
      mockBaseUseCase.execute.mockResolvedValue(Result.ok(mockOutput))

      // Act
      await useCase.execute(validInput)

      // Assert
      const calledWith = mockBaseUseCase.execute.mock.calls[0][0]
      expect(calledWith.skipDuplicateCheck).toBe(true)
    })
  })

  describe('error handling', () => {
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
    it('should return AdminGrantPointsOutput type', async () => {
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
