/**
 * Payment Entity 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { Payment, CreatePaymentProps, PaymentRow } from '@/domain/payment/entities/Payment'
import { PaymentId, OrderId, PaymentStatus, PaymentStatusValue } from '@/domain/payment/value-objects'
import { Money, UserId } from '@/domain/value-objects'
import { ValidationError, BusinessRuleError } from '@/domain/errors'
import { PaymentAlreadyCompletedError, PaymentNotRefundableError } from '@/domain/payment/errors/PaymentError'

describe('Payment Entity', () => {
  // Test fixtures
  const validUserId = UserId.fromTrustedSource('123e4567-e89b-12d3-a456-426614174000')
  const validPaymentId = PaymentId.fromTrustedSource('550e8400-e29b-41d4-a716-446655440000')
  const validOrderId = OrderId.fromTrustedSource('ORDER_1703391234567_abc123')
  const validAmount = Money.create(15000).getValue()
  const validCategoryId = 'category-001'

  const createValidPaymentProps = (): CreatePaymentProps => ({
    userId: validUserId,
    orderId: validOrderId,
    amount: validAmount,
    categoryId: validCategoryId,
  })

  describe('Payment.create', () => {
    it('should create Payment with valid props', () => {
      // Arrange
      const props = createValidPaymentProps()

      // Act
      const result = Payment.create(props)

      // Assert
      expect(result.isOk()).toBe(true)
      const payment = result.getValue()
      expect(payment.userId.equals(validUserId)).toBe(true)
      expect(payment.orderId.equals(validOrderId)).toBe(true)
      expect(payment.amount.equals(validAmount)).toBe(true)
      expect(payment.categoryId).toBe(validCategoryId)
    })

    it('should create Payment with PENDING status', () => {
      // Arrange
      const props = createValidPaymentProps()

      // Act
      const result = Payment.create(props)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().status.isPending()).toBe(true)
    })

    it('should generate PaymentId automatically', () => {
      // Arrange
      const props = createValidPaymentProps()

      // Act
      const result = Payment.create(props)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().id).toBeDefined()
      expect(result.getValue().id.value).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
      )
    })

    it('should create Payment with provided id', () => {
      // Arrange
      const props = {
        ...createValidPaymentProps(),
        id: validPaymentId,
      }

      // Act
      const result = Payment.create(props)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().id.equals(validPaymentId)).toBe(true)
    })

    it('should fail for zero amount', () => {
      // Arrange
      const props = {
        ...createValidPaymentProps(),
        amount: Money.zero(),
      }

      // Act
      const result = Payment.create(props)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })
  })

  describe('Payment.fromPersistence', () => {
    it('should create Payment from database row', () => {
      // Arrange
      const row: PaymentRow = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        user_id: '123e4567-e89b-12d3-a456-426614174000',
        order_id: 'ORDER_1703391234567_abc123',
        amount: 15000,
        status: 'pending',
        category_id: 'category-001',
        payment_key: null,
        toss_response: null,
        approved_at: null,
        created_at: '2024-12-24T00:00:00Z',
      }

      // Act
      const payment = Payment.fromPersistence(row)

      // Assert
      expect(payment.id.value).toBe(row.id)
      expect(payment.userId.value).toBe(row.user_id)
      expect(payment.orderId.value).toBe(row.order_id)
      expect(payment.amount.amount).toBe(row.amount)
      expect(payment.status.value).toBe(PaymentStatusValue.PENDING)
    })

    it('should restore completed payment with payment key', () => {
      // Arrange
      const row: PaymentRow = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        user_id: '123e4567-e89b-12d3-a456-426614174000',
        order_id: 'ORDER_1703391234567_abc123',
        amount: 15000,
        status: 'completed',
        category_id: 'category-001',
        payment_key: 'toss_payment_key_123',
        toss_response: { status: 'DONE' },
        approved_at: '2024-12-24T01:00:00Z',
        created_at: '2024-12-24T00:00:00Z',
      }

      // Act
      const payment = Payment.fromPersistence(row)

      // Assert
      expect(payment.status.isCompleted()).toBe(true)
      expect(payment.paymentKey).toBe('toss_payment_key_123')
      expect(payment.approvedAt).toBeDefined()
    })
  })

  describe('Payment.confirm', () => {
    it('should confirm pending payment', () => {
      // Arrange
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()
      const paymentKey = 'toss_payment_key_123'
      const tossResponse = { status: 'DONE', approvedAt: '2024-12-24T01:00:00Z' }

      // Act
      const result = payment.confirm(paymentKey, tossResponse)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(payment.status.isCompleted()).toBe(true)
      expect(payment.paymentKey).toBe(paymentKey)
    })

    it('should fail to confirm already completed payment', () => {
      // Arrange
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()
      payment.confirm('key1', { status: 'DONE' }) // First confirmation

      // Act
      const result = payment.confirm('key2', { status: 'DONE' }) // Second confirmation

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentAlreadyCompletedError)
    })

    it('should set approvedAt on confirmation', () => {
      // Arrange
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()

      // Act
      payment.confirm('key', { status: 'DONE', approvedAt: '2024-12-24T01:00:00Z' })

      // Assert
      expect(payment.approvedAt).toBeDefined()
    })
  })

  describe('Payment.markFailed', () => {
    it('should mark pending payment as failed', () => {
      // Arrange
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()
      const tossResponse = { status: 'ABORTED', message: 'User cancelled' }

      // Act
      const result = payment.markFailed(tossResponse)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(payment.status.isFailed()).toBe(true)
    })

    it('should fail to mark completed payment as failed', () => {
      // Arrange
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()
      payment.confirm('key', { status: 'DONE' })

      // Act
      const result = payment.markFailed({ status: 'ABORTED' })

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(BusinessRuleError)
    })
  })

  describe('Payment.refund', () => {
    it('should refund completed payment', () => {
      // Arrange
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()
      payment.confirm('key', { status: 'DONE' })

      // Act
      const result = payment.refund()

      // Assert
      expect(result.isOk()).toBe(true)
      expect(payment.status.isCancelled()).toBe(true)
    })

    it('should fail to refund pending payment', () => {
      // Arrange
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()

      // Act
      const result = payment.refund()

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentNotRefundableError)
    })

    it('should fail to refund already cancelled payment', () => {
      // Arrange
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()
      payment.confirm('key', { status: 'DONE' })
      payment.refund() // First refund

      // Act
      const result = payment.refund() // Second refund

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentNotRefundableError)
    })
  })

  describe('Payment.canConfirm', () => {
    it('should return true for pending payment', () => {
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()

      expect(payment.canConfirm()).toBe(true)
    })

    it('should return false for completed payment', () => {
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()
      payment.confirm('key', { status: 'DONE' })

      expect(payment.canConfirm()).toBe(false)
    })

    it('should return false for failed payment', () => {
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()
      payment.markFailed({ status: 'ABORTED' })

      expect(payment.canConfirm()).toBe(false)
    })
  })

  describe('Payment.canRefund', () => {
    it('should return true for completed payment', () => {
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()
      payment.confirm('key', { status: 'DONE' })

      expect(payment.canRefund()).toBe(true)
    })

    it('should return false for pending payment', () => {
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()

      expect(payment.canRefund()).toBe(false)
    })

    it('should return false for cancelled payment', () => {
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()
      payment.confirm('key', { status: 'DONE' })
      payment.refund()

      expect(payment.canRefund()).toBe(false)
    })
  })

  describe('Payment.getRefundableAmount', () => {
    it('should return full amount for completed payment', () => {
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()
      payment.confirm('key', { status: 'DONE' })

      const refundable = payment.getRefundableAmount()

      expect(refundable.equals(validAmount)).toBe(true)
    })

    it('should return zero for non-refundable payment', () => {
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()

      const refundable = payment.getRefundableAmount()

      expect(refundable.equals(Money.zero())).toBe(true)
    })
  })

  describe('Payment.toPersistence', () => {
    it('should convert to database row', () => {
      // Arrange
      const props = {
        ...createValidPaymentProps(),
        id: validPaymentId,
      }
      const payment = Payment.create(props).getValue()

      // Act
      const row = payment.toPersistence()

      // Assert
      expect(row.id).toBe(validPaymentId.value)
      expect(row.user_id).toBe(validUserId.value)
      expect(row.order_id).toBe(validOrderId.value)
      expect(row.amount).toBe(validAmount.amount)
      expect(row.status).toBe('pending')
      expect(row.category_id).toBe(validCategoryId)
    })

    it('should include payment key and toss response for completed payment', () => {
      // Arrange
      const props = createValidPaymentProps()
      const payment = Payment.create(props).getValue()
      const paymentKey = 'toss_key_123'
      const tossResponse = { status: 'DONE' }
      payment.confirm(paymentKey, tossResponse)

      // Act
      const row = payment.toPersistence()

      // Assert
      expect(row.status).toBe('completed')
      expect(row.payment_key).toBe(paymentKey)
      expect(row.toss_response).toEqual(tossResponse)
      expect(row.approved_at).toBeDefined()
    })
  })
})
