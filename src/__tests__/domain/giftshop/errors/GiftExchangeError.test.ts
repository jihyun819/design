/**
 * GiftExchangeError 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import {
  ExchangeNotFoundError,
  InsufficientPointsError,
  SecurityBlockedError,
  InvalidStatusTransitionError,
  GiftishowApiError,
} from '@/domain/giftshop/errors/GiftExchangeError'
import { NotFoundError, BusinessRuleError, InfrastructureError } from '@/domain/errors'

describe('GiftExchangeError', () => {
  describe('ExchangeNotFoundError', () => {
    it('should be instance of NotFoundError', () => {
      const error = new ExchangeNotFoundError('exchange-123')
      expect(error).toBeInstanceOf(NotFoundError)
    })

    it('should have correct code', () => {
      const error = new ExchangeNotFoundError('exchange-123')
      expect(error.code).toBe('EXCHANGE_NOT_FOUND')
    })

    it('should contain exchange ID in message', () => {
      const error = new ExchangeNotFoundError('exchange-123')
      expect(error.message).toContain('exchange-123')
    })

    it('should have resourceType as GiftExchange', () => {
      const error = new ExchangeNotFoundError('exchange-123')
      expect(error.resourceType).toBe('GiftExchange')
    })

    it('should have resourceId', () => {
      const error = new ExchangeNotFoundError('exchange-123')
      expect(error.resourceId).toBe('exchange-123')
    })
  })

  describe('InsufficientPointsError', () => {
    it('should be instance of BusinessRuleError', () => {
      const error = new InsufficientPointsError(500, 1000)
      expect(error).toBeInstanceOf(BusinessRuleError)
    })

    it('should have correct code', () => {
      const error = new InsufficientPointsError(500, 1000)
      expect(error.code).toBe('INSUFFICIENT_POINTS')
    })

    it('should contain required and available points in message', () => {
      const error = new InsufficientPointsError(500, 1000)
      expect(error.message).toContain('500')
      expect(error.message).toContain('1,000') // formatted with comma
    })

    it('should have available and required properties', () => {
      const error = new InsufficientPointsError(500, 1000)
      expect(error.available).toBe(500)
      expect(error.required).toBe(1000)
    })

    it('should calculate shortfall', () => {
      const error = new InsufficientPointsError(500, 1000)
      expect(error.shortfall).toBe(500)
    })
  })

  describe('SecurityBlockedError', () => {
    it('should be instance of BusinessRuleError', () => {
      const error = new SecurityBlockedError('Daily limit exceeded')
      expect(error).toBeInstanceOf(BusinessRuleError)
    })

    it('should have correct code', () => {
      const error = new SecurityBlockedError('Daily limit exceeded')
      expect(error.code).toBe('SECURITY_BLOCKED')
    })

    it('should contain reason in message', () => {
      const error = new SecurityBlockedError('Daily limit exceeded')
      expect(error.message).toContain('Daily limit exceeded')
    })

    it('should have reason property', () => {
      const error = new SecurityBlockedError('Suspicious activity detected')
      expect(error.reason).toBe('Suspicious activity detected')
    })
  })

  describe('InvalidStatusTransitionError', () => {
    it('should be instance of BusinessRuleError', () => {
      const error = new InvalidStatusTransitionError('pending', 'completed')
      expect(error).toBeInstanceOf(BusinessRuleError)
    })

    it('should have correct code', () => {
      const error = new InvalidStatusTransitionError('pending', 'completed')
      expect(error.code).toBe('INVALID_STATUS_TRANSITION')
    })

    it('should contain current and attempted status in message', () => {
      const error = new InvalidStatusTransitionError('pending', 'completed')
      expect(error.message).toContain('pending')
      expect(error.message).toContain('completed')
    })

    it('should have currentStatus and attemptedStatus properties', () => {
      const error = new InvalidStatusTransitionError('pending', 'completed')
      expect(error.currentStatus).toBe('pending')
      expect(error.attemptedStatus).toBe('completed')
    })
  })

  describe('GiftishowApiError', () => {
    it('should be instance of InfrastructureError', () => {
      const error = new GiftishowApiError('API call failed', 'E001')
      expect(error).toBeInstanceOf(InfrastructureError)
    })

    it('should have correct code', () => {
      const error = new GiftishowApiError('API call failed', 'E001')
      expect(error.code).toBe('GIFTISHOW_API_ERROR')
    })

    it('should contain message', () => {
      const error = new GiftishowApiError('API call failed', 'E001')
      expect(error.message).toContain('API call failed')
    })

    it('should have apiErrorCode property', () => {
      const error = new GiftishowApiError('API call failed', 'E001')
      expect(error.apiErrorCode).toBe('E001')
    })

    it('should work without apiErrorCode', () => {
      const error = new GiftishowApiError('API call failed')
      expect(error.apiErrorCode).toBeUndefined()
    })

    it('should create from Error', () => {
      const originalError = new Error('Network timeout')
      const error = GiftishowApiError.fromError(originalError, '기프티콘 발송')

      expect(error.message).toContain('Network timeout')
      expect(error.message).toContain('기프티콘 발송')
      expect(error.originalError).toBe(originalError)
    })

    it('should create network error', () => {
      const error = GiftishowApiError.networkError()
      expect(error.message).toContain('네트워크')
    })

    it('should create timeout error', () => {
      const error = GiftishowApiError.timeout()
      expect(error.message).toContain('시간')
    })
  })
})
