/**
 * RefundPaymentUseCase 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import {
  RefundPaymentUseCase,
  RefundPaymentInput,
} from '@/application/payment/usecases/RefundPaymentUseCase'
import { IPaymentRepository } from '@/application/payment/ports/IPaymentRepository'
import { IPaymentGateway, TossCancelResponse } from '@/application/payment/ports/IPaymentGateway'
import {
  Payment,
  PaymentId,
  OrderId,
  PaymentNotFoundError,
  PaymentNotRefundableError,
  PaymentGatewayError,
} from '@/domain/payment'
import { UserId, Money } from '@/domain/value-objects'
import { ValidationError } from '@/domain/errors'
import { Result } from '@/shared/result'

describe('RefundPaymentUseCase', () => {
  // Mocks
  let mockRepository: jest.Mocked<IPaymentRepository>
  let mockGateway: jest.Mocked<IPaymentGateway>
  let useCase: RefundPaymentUseCase

  // Test fixtures
  const validUserId = UserId.fromTrustedSource('123e4567-e89b-12d3-a456-426614174000')
  const validPaymentId = PaymentId.fromTrustedSource('550e8400-e29b-41d4-a716-446655440000')
  const validOrderId = OrderId.fromTrustedSource('ORDER_1703391234567_abc123')
  const validAmount = 15000
  const validPaymentKey = 'toss_payment_key_123'
  const categoryId = 'category-001'
  const cancelReason = '고객 요청으로 환불'

  const createCompletedPayment = (): Payment => {
    const payment = Payment.create({
      id: validPaymentId,
      userId: validUserId,
      orderId: validOrderId,
      amount: Money.create(validAmount).getValue(),
      categoryId,
    }).getValue()
    payment.confirm(validPaymentKey, { status: 'DONE', approvedAt: new Date().toISOString() })
    return payment
  }

  const createTossCancelResponse = (): TossCancelResponse => ({
    paymentKey: validPaymentKey,
    orderId: validOrderId.value,
    status: 'CANCELED',
    cancels: [
      {
        cancelAmount: validAmount,
        cancelReason,
        taxFreeAmount: 0,
        taxExemptionAmount: 0,
        refundableAmount: 0,
        easyPayDiscountAmount: 0,
        canceledAt: new Date().toISOString(),
        transactionKey: 'txn_123',
        receiptKey: 'receipt_123',
      },
    ],
    totalAmount: validAmount,
    balanceAmount: 0,
    approvedAt: new Date().toISOString(),
    canceledAt: new Date().toISOString(),
  })

  const createValidInput = (): RefundPaymentInput => ({
    paymentId: validPaymentId.value,
    reason: cancelReason,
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

    useCase = new RefundPaymentUseCase(mockRepository, mockGateway)
  })

  describe('execute', () => {
    it('should refund completed payment successfully', async () => {
      // Arrange
      const payment = createCompletedPayment()
      mockRepository.findById.mockResolvedValue(Result.ok(payment))
      mockGateway.cancelPayment.mockResolvedValue(Result.ok(createTossCancelResponse()))
      mockRepository.update.mockResolvedValue(Result.ok(undefined))
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().payment.status.isCancelled()).toBe(true)
    })

    it('should call Toss cancel API with correct parameters', async () => {
      // Arrange
      const payment = createCompletedPayment()
      mockRepository.findById.mockResolvedValue(Result.ok(payment))
      mockGateway.cancelPayment.mockResolvedValue(Result.ok(createTossCancelResponse()))
      mockRepository.update.mockResolvedValue(Result.ok(undefined))
      const input = createValidInput()

      // Act
      await useCase.execute(input)

      // Assert
      expect(mockGateway.cancelPayment).toHaveBeenCalledWith({
        paymentKey: validPaymentKey,
        cancelReason,
        cancelAmount: undefined, // Full refund
      })
    })

    it('should support partial refund with amount', async () => {
      // Arrange
      const payment = createCompletedPayment()
      mockRepository.findById.mockResolvedValue(Result.ok(payment))
      mockGateway.cancelPayment.mockResolvedValue(Result.ok(createTossCancelResponse()))
      mockRepository.update.mockResolvedValue(Result.ok(undefined))
      const partialAmount = 5000
      const input: RefundPaymentInput = {
        ...createValidInput(),
        amount: partialAmount,
      }

      // Act
      await useCase.execute(input)

      // Assert
      expect(mockGateway.cancelPayment).toHaveBeenCalledWith({
        paymentKey: validPaymentKey,
        cancelReason,
        cancelAmount: expect.any(Money),
      })
    })

    it('should update payment in repository after refund', async () => {
      // Arrange
      const payment = createCompletedPayment()
      mockRepository.findById.mockResolvedValue(Result.ok(payment))
      mockGateway.cancelPayment.mockResolvedValue(Result.ok(createTossCancelResponse()))
      mockRepository.update.mockResolvedValue(Result.ok(undefined))
      const input = createValidInput()

      // Act
      await useCase.execute(input)

      // Assert
      expect(mockRepository.update).toHaveBeenCalledTimes(1)
    })

    it('should fail when payment not found', async () => {
      // Arrange
      mockRepository.findById.mockResolvedValue(
        Result.err(new PaymentNotFoundError(validPaymentId.value))
      )
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentNotFoundError)
    })

    it('should fail when payment is not completed', async () => {
      // Arrange - Create pending payment (not completed)
      const pendingPayment = Payment.create({
        id: validPaymentId,
        userId: validUserId,
        orderId: validOrderId,
        amount: Money.create(validAmount).getValue(),
        categoryId,
      }).getValue()
      mockRepository.findById.mockResolvedValue(Result.ok(pendingPayment))
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentNotRefundableError)
    })

    it('should fail when payment already refunded', async () => {
      // Arrange
      const payment = createCompletedPayment()
      payment.refund() // Already refunded
      mockRepository.findById.mockResolvedValue(Result.ok(payment))
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentNotRefundableError)
    })

    it('should fail when refund amount exceeds payment amount', async () => {
      // Arrange
      const payment = createCompletedPayment()
      mockRepository.findById.mockResolvedValue(Result.ok(payment))
      const input: RefundPaymentInput = {
        ...createValidInput(),
        amount: validAmount + 1000, // More than original
      }

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail when Toss cancel API fails', async () => {
      // Arrange
      const payment = createCompletedPayment()
      mockRepository.findById.mockResolvedValue(Result.ok(payment))
      mockGateway.cancelPayment.mockResolvedValue(
        Result.err(new PaymentGatewayError('Cancel failed', 'TOSS_002'))
      )
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentGatewayError)
    })

    it('should return refund details on success', async () => {
      // Arrange
      const payment = createCompletedPayment()
      mockRepository.findById.mockResolvedValue(Result.ok(payment))
      mockGateway.cancelPayment.mockResolvedValue(Result.ok(createTossCancelResponse()))
      mockRepository.update.mockResolvedValue(Result.ok(undefined))
      const input = createValidInput()

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isOk()).toBe(true)
      const output = result.getValue()
      expect(output.refundAmount.amount).toBe(validAmount)
      expect(output.refundedAt).toBeDefined()
    })

    it('should fail for empty reason', async () => {
      // Arrange
      const payment = createCompletedPayment()
      mockRepository.findById.mockResolvedValue(Result.ok(payment))
      const input: RefundPaymentInput = {
        ...createValidInput(),
        reason: '',
      }

      // Act
      const result = await useCase.execute(input)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })
  })
})
