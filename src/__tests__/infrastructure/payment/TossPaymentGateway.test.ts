/**
 * TossPaymentGateway 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { TossPaymentGateway } from '@/infrastructure/payment/TossPaymentGateway'
import { OrderId, PaymentGatewayError } from '@/domain/payment'
import { Money } from '@/domain/value-objects'

// Mock global fetch
const mockFetch = jest.fn()
global.fetch = mockFetch

describe('TossPaymentGateway', () => {
  let gateway: TossPaymentGateway
  const secretKey = 'test_sk_1234567890'

  // Test fixtures
  const validPaymentKey = 'toss_payment_key_123'
  const validOrderId = OrderId.fromTrustedSource('ORDER_1703391234567_abc123')
  const validAmount = Money.create(15000).getValue()

  const createSuccessfulConfirmResponse = () => ({
    paymentKey: validPaymentKey,
    orderId: validOrderId.value,
    status: 'DONE',
    method: 'CARD',
    totalAmount: validAmount.amount,
    balanceAmount: validAmount.amount,
    suppliedAmount: Math.floor(validAmount.amount / 1.1),
    vat: Math.floor(validAmount.amount - validAmount.amount / 1.1),
    approvedAt: new Date().toISOString(),
  })

  const createSuccessfulCancelResponse = () => ({
    paymentKey: validPaymentKey,
    orderId: validOrderId.value,
    status: 'CANCELED',
    cancels: [
      {
        cancelAmount: validAmount.amount,
        cancelReason: '고객 요청',
        taxFreeAmount: 0,
        taxExemptionAmount: 0,
        refundableAmount: 0,
        easyPayDiscountAmount: 0,
        canceledAt: new Date().toISOString(),
        transactionKey: 'txn_123',
        receiptKey: 'receipt_123',
      },
    ],
    totalAmount: validAmount.amount,
    balanceAmount: 0,
    approvedAt: new Date().toISOString(),
    canceledAt: new Date().toISOString(),
  })

  beforeEach(() => {
    jest.clearAllMocks()
    gateway = new TossPaymentGateway(secretKey)
  })

  describe('confirmPayment', () => {
    it('should confirm payment successfully', async () => {
      // Arrange
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(createSuccessfulConfirmResponse()),
      })

      // Act
      const result = await gateway.confirmPayment({
        paymentKey: validPaymentKey,
        orderId: validOrderId,
        amount: validAmount,
      })

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().status).toBe('DONE')
    })

    it('should call Toss API with correct parameters', async () => {
      // Arrange
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(createSuccessfulConfirmResponse()),
      })

      // Act
      await gateway.confirmPayment({
        paymentKey: validPaymentKey,
        orderId: validOrderId,
        amount: validAmount,
      })

      // Assert
      expect(mockFetch).toHaveBeenCalledWith(
        `https://api.tosspayments.com/v1/payments/confirm`,
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            Authorization: expect.stringContaining('Basic'),
          }),
          body: expect.stringContaining(validPaymentKey),
        })
      )
    })

    it('should return PaymentGatewayError on API failure', async () => {
      // Arrange
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: jest.fn().mockResolvedValue({
          code: 'INVALID_REQUEST',
          message: 'Invalid payment key',
        }),
      })

      // Act
      const result = await gateway.confirmPayment({
        paymentKey: validPaymentKey,
        orderId: validOrderId,
        amount: validAmount,
      })

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentGatewayError)
    })

    it('should return PaymentGatewayError on network error', async () => {
      // Arrange
      mockFetch.mockRejectedValue(new Error('Network error'))

      // Act
      const result = await gateway.confirmPayment({
        paymentKey: validPaymentKey,
        orderId: validOrderId,
        amount: validAmount,
      })

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentGatewayError)
    })
  })

  describe('cancelPayment', () => {
    it('should cancel payment successfully', async () => {
      // Arrange
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(createSuccessfulCancelResponse()),
      })

      // Act
      const result = await gateway.cancelPayment({
        paymentKey: validPaymentKey,
        cancelReason: '고객 요청',
      })

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().status).toBe('CANCELED')
    })

    it('should call Toss cancel API with correct parameters', async () => {
      // Arrange
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(createSuccessfulCancelResponse()),
      })

      // Act
      await gateway.cancelPayment({
        paymentKey: validPaymentKey,
        cancelReason: '고객 요청',
      })

      // Assert
      expect(mockFetch).toHaveBeenCalledWith(
        `https://api.tosspayments.com/v1/payments/${validPaymentKey}/cancel`,
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('고객 요청'),
        })
      )
    })

    it('should support partial refund with amount', async () => {
      // Arrange
      const partialAmount = Money.create(5000).getValue()
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(createSuccessfulCancelResponse()),
      })

      // Act
      await gateway.cancelPayment({
        paymentKey: validPaymentKey,
        cancelReason: '부분 환불',
        cancelAmount: partialAmount,
      })

      // Assert
      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          body: expect.stringContaining('5000'),
        })
      )
    })

    it('should return PaymentGatewayError on cancel failure', async () => {
      // Arrange
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: jest.fn().mockResolvedValue({
          code: 'ALREADY_CANCELED',
          message: 'Already canceled payment',
        }),
      })

      // Act
      const result = await gateway.cancelPayment({
        paymentKey: validPaymentKey,
        cancelReason: '고객 요청',
      })

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentGatewayError)
      expect(result.getError().gatewayErrorCode).toBe('ALREADY_CANCELED')
    })
  })
})
