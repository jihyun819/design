/**
 * PreparePaymentUseCase 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { PreparePaymentUseCase, PreparePaymentInput, PreparePaymentOutput } from '@/application/payment/usecases/PreparePaymentUseCase'
import { IPaymentRepository } from '@/application/payment/ports/IPaymentRepository'
import { Payment, OrderId, PaymentId } from '@/domain/payment'
import { UserId, Money } from '@/domain/value-objects'
import { ValidationError } from '@/domain/errors'
import { Result } from '@/shared/result'

describe('PreparePaymentUseCase', () => {
  // Mock repository
  let mockRepository: jest.Mocked<IPaymentRepository>
  let useCase: PreparePaymentUseCase

  // Test fixtures
  const validUserId = UserId.fromTrustedSource('123e4567-e89b-12d3-a456-426614174000')
  const validCategoryId = 'category-001'
  const validAmount = 15000
  const validOrderName = '럭키베리 운세 보고서'

  const createValidInput = (): PreparePaymentInput => ({
    userId: validUserId,
    categoryId: validCategoryId,
    amount: validAmount,
    orderName: validOrderName,
  })

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findByOrderId: jest.fn(),
      findByUserIdAndOrderId: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      existsByOrderId: jest.fn(),
    }

    useCase = new PreparePaymentUseCase(mockRepository)
  })

  describe('execute', () => {
    it('should create a new payment with PENDING status', async () => {
      // Arrange
      mockRepository.save.mockResolvedValue(Result.ok(undefined))
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isOk()).toBe(true)
      const output = result.getValue()
      expect(output.payment).toBeDefined()
      expect(output.payment.status.isPending()).toBe(true)
    })

    it('should generate orderId automatically', async () => {
      // Arrange
      mockRepository.save.mockResolvedValue(Result.ok(undefined))
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isOk()).toBe(true)
      const output = result.getValue()
      expect(output.orderId).toMatch(/^ORDER_\d{13}_[a-z0-9]+$/)
    })

    it('should save payment to repository', async () => {
      // Arrange
      mockRepository.save.mockResolvedValue(Result.ok(undefined))
      const input = createValidInput()

      // Act
      await useCase.execute(input)

      // Assert
      expect(mockRepository.save).toHaveBeenCalledTimes(1)
      const savedPayment = mockRepository.save.mock.calls[0][0]
      expect(savedPayment.userId.equals(validUserId)).toBe(true)
      expect(savedPayment.amount.amount).toBe(validAmount)
      expect(savedPayment.categoryId).toBe(validCategoryId)
    })

    it('should fail for zero amount', async () => {
      // Arrange
      const input = {
        ...createValidInput(),
        amount: 0,
      }

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for negative amount', async () => {
      // Arrange
      const input = {
        ...createValidInput(),
        amount: -1000,
      }

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for empty categoryId', async () => {
      // Arrange
      const input = {
        ...createValidInput(),
        categoryId: '',
      }

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should return payment details in output', async () => {
      // Arrange
      mockRepository.save.mockResolvedValue(Result.ok(undefined))
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isOk()).toBe(true)
      const output = result.getValue()
      expect(output.paymentId).toBeDefined()
      expect(output.orderId).toBeDefined()
      expect(output.amount).toBe(validAmount)
      expect(output.orderName).toBe(validOrderName)
    })

    it('should propagate repository save errors', async () => {
      // Arrange
      const dbError = new Error('Database connection failed')
      mockRepository.save.mockRejectedValue(dbError)
      const input = createValidInput()

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow()
    })
  })
})
