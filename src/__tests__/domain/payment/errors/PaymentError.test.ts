/**
 * Payment Domain Errors 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import {
  PaymentNotFoundError,
  PaymentAlreadyCompletedError,
  PaymentNotRefundableError,
  PaymentGatewayError,
  InvalidPaymentStateError,
} from '@/domain/payment/errors/PaymentError'
import { NotFoundError, BusinessRuleError, InfrastructureError } from '@/domain/errors'

describe('Payment Domain Errors', () => {
  describe('PaymentNotFoundError', () => {
    it('should extend NotFoundError', () => {
      const error = new PaymentNotFoundError('payment-123')

      expect(error).toBeInstanceOf(NotFoundError)
      expect(error.code).toBe('PAYMENT_NOT_FOUND')
    })

    it('should include payment ID in message', () => {
      const error = new PaymentNotFoundError('payment-123')

      expect(error.message).toContain('payment-123')
    })

    it('should have resourceType as Payment', () => {
      const error = new PaymentNotFoundError('payment-123')

      expect(error.resourceType).toBe('Payment')
    })

    it('should have byOrderId factory method', () => {
      const error = PaymentNotFoundError.byOrderId('ORDER_123')

      expect(error.message).toContain('ORDER_123')
    })
  })

  describe('PaymentAlreadyCompletedError', () => {
    it('should extend BusinessRuleError', () => {
      const error = new PaymentAlreadyCompletedError('payment-123')

      expect(error).toBeInstanceOf(BusinessRuleError)
      expect(error.code).toBe('PAYMENT_ALREADY_COMPLETED')
    })

    it('should include payment ID in message', () => {
      const error = new PaymentAlreadyCompletedError('payment-123')

      expect(error.message).toContain('payment-123')
    })
  })

  describe('PaymentNotRefundableError', () => {
    it('should extend BusinessRuleError', () => {
      const error = new PaymentNotRefundableError('payment-123', 'already cancelled')

      expect(error).toBeInstanceOf(BusinessRuleError)
      expect(error.code).toBe('PAYMENT_NOT_REFUNDABLE')
    })

    it('should include payment ID and reason in message', () => {
      const error = new PaymentNotRefundableError('payment-123', 'already cancelled')

      expect(error.message).toContain('payment-123')
      expect(error.message).toContain('already cancelled')
    })
  })

  describe('PaymentGatewayError', () => {
    it('should extend InfrastructureError', () => {
      const error = new PaymentGatewayError('Connection failed')

      expect(error).toBeInstanceOf(InfrastructureError)
      expect(error.code).toBe('PAYMENT_GATEWAY_ERROR')
    })

    it('should include gateway error details', () => {
      const error = new PaymentGatewayError('Connection failed', 'TOSS_001')

      expect(error.message).toContain('Connection failed')
      expect(error.gatewayErrorCode).toBe('TOSS_001')
    })

    it('should wrap original error', () => {
      const originalError = new Error('Network timeout')
      const error = PaymentGatewayError.fromError(originalError, 'Toss API call failed')

      expect(error.originalError).toBe(originalError)
      expect(error.message).toContain('Toss API call failed')
    })
  })

  describe('InvalidPaymentStateError', () => {
    it('should extend BusinessRuleError', () => {
      const error = new InvalidPaymentStateError('pending', 'cancelled')

      expect(error).toBeInstanceOf(BusinessRuleError)
      expect(error.code).toBe('INVALID_PAYMENT_STATE')
    })

    it('should include current and attempted states', () => {
      const error = new InvalidPaymentStateError('pending', 'cancelled')

      expect(error.message).toContain('pending')
      expect(error.message).toContain('cancelled')
      expect(error.currentState).toBe('pending')
      expect(error.attemptedState).toBe('cancelled')
    })
  })
})
