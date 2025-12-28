/**
 * ConfirmPaymentUseCase 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import {
  ConfirmPaymentUseCase,
  ConfirmPaymentInput,
} from '@/application/payment/usecases/ConfirmPaymentUseCase'
import { IPaymentRepository } from '@/application/payment/ports/IPaymentRepository'
import { IPaymentGateway, TossConfirmResponse } from '@/application/payment/ports/IPaymentGateway'
import {
  Payment,
  OrderId,
  PaymentNotFoundError,
  PaymentAlreadyCompletedError,
  PaymentGatewayError,
} from '@/domain/payment'
import { UserId, Money } from '@/domain/value-objects'
import { ValidationError } from '@/domain/errors'
import { Result } from '@/shared/result'

describe('ConfirmPaymentUseCase', () => {
  // Mocks
  let mockRepository: jest.Mocked<IPaymentRepository>
  let mockGateway: jest.Mocked<IPaymentGateway>
  let useCase: ConfirmPaymentUseCase

  // Test fixtures
  const validUserId = UserId.fromTrustedSource('123e4567-e89b-12d3-a456-426614174000')
  const validOrderId = OrderId.fromTrustedSource('ORDER_1703391234567_abc123')
  const validAmount = 15000
  const validPaymentKey = 'toss_payment_key_123'
  const categoryId = 'category-001'

  const createPendingPayment = (): Payment => {
    return Payment.create({
      userId: validUserId,
      orderId: validOrderId,
      amount: Money.create(validAmount).getValue(),
      categoryId,
    }).getValue()
  }

  const createTossConfirmResponse = (): TossConfirmResponse => ({
    paymentKey: validPaymentKey,
    orderId: validOrderId.value,
    status: 'DONE',
    method: 'CARD',
    totalAmount: validAmount,
    balanceAmount: validAmount,
    suppliedAmount: Math.floor(validAmount / 1.1),
    vat: Math.floor(validAmount - validAmount / 1.1),
    approvedAt: new Date().toISOString(),
  })

  const createValidInput = (): ConfirmPaymentInput => ({
    orderId: validOrderId.value,
    paymentKey: validPaymentKey,
    amount: validAmount,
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

    mockGateway = {
      confirmPayment: jest.fn(),
      cancelPayment: jest.fn(),
    }

    useCase = new ConfirmPaymentUseCase(mockRepository, mockGateway)
  })

  describe('execute', () => {
    it('should confirm pending payment successfully', async () => {
      // Arrange
      const payment = createPendingPayment()
      mockRepository.findByOrderId.mockResolvedValue(Result.ok(payment))
      mockGateway.confirmPayment.mockResolvedValue(Result.ok(createTossConfirmResponse()))
      mockRepository.update.mockResolvedValue(Result.ok(undefined))
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().payment.status.isCompleted()).toBe(true)
    })

    it('should call Toss API with correct parameters', async () => {
      // Arrange
      const payment = createPendingPayment()
      mockRepository.findByOrderId.mockResolvedValue(Result.ok(payment))
      mockGateway.confirmPayment.mockResolvedValue(Result.ok(createTossConfirmResponse()))
      mockRepository.update.mockResolvedValue(Result.ok(undefined))
      const input = createValidInput()

      // Act
      await useCase.execute(input)

      // Assert
      expect(mockGateway.confirmPayment).toHaveBeenCalledWith({
        paymentKey: validPaymentKey,
        orderId: validOrderId,
        amount: expect.any(Money),
      })
    })

    it('should update payment in repository after confirmation', async () => {
      // Arrange
      const payment = createPendingPayment()
      mockRepository.findByOrderId.mockResolvedValue(Result.ok(payment))
      mockGateway.confirmPayment.mockResolvedValue(Result.ok(createTossConfirmResponse()))
      mockRepository.update.mockResolvedValue(Result.ok(undefined))
      const input = createValidInput()

      // Act
      await useCase.execute(input)

      // Assert
      expect(mockRepository.update).toHaveBeenCalledTimes(1)
    })

    it('should fail when payment not found', async () => {
      // Arrange
      mockRepository.findByOrderId.mockResolvedValue(
        Result.err(new PaymentNotFoundError(validOrderId.value))
      )
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentNotFoundError)
    })

    it('should fail when payment already completed', async () => {
      // Arrange
      const payment = createPendingPayment()
      payment.confirm(validPaymentKey, { status: 'DONE' }) // Already confirmed
      mockRepository.findByOrderId.mockResolvedValue(Result.ok(payment))
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentAlreadyCompletedError)
    })

    it('should fail when amount mismatch', async () => {
      // Arrange
      const payment = createPendingPayment()
      mockRepository.findByOrderId.mockResolvedValue(Result.ok(payment))
      const input = {
        ...createValidInput(),
        amount: 20000, // Different amount
      }

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should mark payment as failed when Toss API fails', async () => {
      // Arrange
      const payment = createPendingPayment()
      mockRepository.findByOrderId.mockResolvedValue(Result.ok(payment))
      mockGateway.confirmPayment.mockResolvedValue(
        Result.err(new PaymentGatewayError('Payment failed', 'TOSS_001'))
      )
      mockRepository.update.mockResolvedValue(Result.ok(undefined))
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentGatewayError)
      // Payment should be marked as failed
      expect(mockRepository.update).toHaveBeenCalled()
    })

    it('should return payment key and approved time on success', async () => {
      // Arrange
      const payment = createPendingPayment()
      mockRepository.findByOrderId.mockResolvedValue(Result.ok(payment))
      mockGateway.confirmPayment.mockResolvedValue(Result.ok(createTossConfirmResponse()))
      mockRepository.update.mockResolvedValue(Result.ok(undefined))
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isOk()).toBe(true)
      const output = result.getValue()
      expect(output.payment.paymentKey).toBe(validPaymentKey)
      expect(output.payment.approvedAt).toBeDefined()
    })
  })
})
