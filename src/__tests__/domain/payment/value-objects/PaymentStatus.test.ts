/**
 * PaymentStatus Value Object 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import {
  PaymentStatus,
  PaymentStatusValue,
} from '@/domain/payment/value-objects/PaymentStatus'
import { BusinessRuleError, ValidationError } from '@/domain/errors'

describe('PaymentStatus Value Object', () => {
  describe('PaymentStatus.create', () => {
    it('should create PaymentStatus with PENDING', () => {
      // Arrange & Act
      const result = PaymentStatus.create(PaymentStatusValue.PENDING)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(PaymentStatusValue.PENDING)
    })

    it('should create PaymentStatus with COMPLETED', () => {
      // Arrange & Act
      const result = PaymentStatus.create(PaymentStatusValue.COMPLETED)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(PaymentStatusValue.COMPLETED)
    })

    it('should create PaymentStatus with FAILED', () => {
      // Arrange & Act
      const result = PaymentStatus.create(PaymentStatusValue.FAILED)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(PaymentStatusValue.FAILED)
    })

    it('should create PaymentStatus with CANCELLED', () => {
      // Arrange & Act
      const result = PaymentStatus.create(PaymentStatusValue.CANCELLED)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(PaymentStatusValue.CANCELLED)
    })
  })

  describe('PaymentStatus.pending', () => {
    it('should create PENDING status', () => {
      // Act
      const status = PaymentStatus.pending()

      // Assert
      expect(status.value).toBe(PaymentStatusValue.PENDING)
      expect(status.isPending()).toBe(true)
    })
  })

  describe('PaymentStatus.fromString', () => {
    it('should create from lowercase string', () => {
      // Act
      const result = PaymentStatus.fromString('pending')

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(PaymentStatusValue.PENDING)
    })

    it('should create from uppercase string', () => {
      // Act
      const result = PaymentStatus.fromString('COMPLETED')

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(PaymentStatusValue.COMPLETED)
    })

    it('should fail for invalid status string', () => {
      // Act
      const result = PaymentStatus.fromString('invalid')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })
  })

  describe('PaymentStatus state checks', () => {
    it('isPending should return true only for PENDING', () => {
      const pending = PaymentStatus.pending()
      const completed = PaymentStatus.create(PaymentStatusValue.COMPLETED).getValue()

      expect(pending.isPending()).toBe(true)
      expect(completed.isPending()).toBe(false)
    })

    it('isCompleted should return true only for COMPLETED', () => {
      const pending = PaymentStatus.pending()
      const completed = PaymentStatus.create(PaymentStatusValue.COMPLETED).getValue()

      expect(completed.isCompleted()).toBe(true)
      expect(pending.isCompleted()).toBe(false)
    })

    it('isFailed should return true only for FAILED', () => {
      const failed = PaymentStatus.create(PaymentStatusValue.FAILED).getValue()
      const pending = PaymentStatus.pending()

      expect(failed.isFailed()).toBe(true)
      expect(pending.isFailed()).toBe(false)
    })

    it('isCancelled should return true only for CANCELLED', () => {
      const cancelled = PaymentStatus.create(PaymentStatusValue.CANCELLED).getValue()
      const pending = PaymentStatus.pending()

      expect(cancelled.isCancelled()).toBe(true)
      expect(pending.isCancelled()).toBe(false)
    })

    it('isFinal should return true for COMPLETED, FAILED, CANCELLED', () => {
      const pending = PaymentStatus.pending()
      const completed = PaymentStatus.create(PaymentStatusValue.COMPLETED).getValue()
      const failed = PaymentStatus.create(PaymentStatusValue.FAILED).getValue()
      const cancelled = PaymentStatus.create(PaymentStatusValue.CANCELLED).getValue()

      expect(pending.isFinal()).toBe(false)
      expect(completed.isFinal()).toBe(true)
      expect(failed.isFinal()).toBe(true)
      expect(cancelled.isFinal()).toBe(true)
    })
  })

  describe('PaymentStatus transitions', () => {
    describe('canTransitionTo', () => {
      it('PENDING can transition to COMPLETED', () => {
        const pending = PaymentStatus.pending()
        expect(pending.canTransitionTo(PaymentStatusValue.COMPLETED)).toBe(true)
      })

      it('PENDING can transition to FAILED', () => {
        const pending = PaymentStatus.pending()
        expect(pending.canTransitionTo(PaymentStatusValue.FAILED)).toBe(true)
      })

      it('PENDING cannot transition to CANCELLED', () => {
        const pending = PaymentStatus.pending()
        expect(pending.canTransitionTo(PaymentStatusValue.CANCELLED)).toBe(false)
      })

      it('COMPLETED can transition to CANCELLED (refund)', () => {
        const completed = PaymentStatus.create(PaymentStatusValue.COMPLETED).getValue()
        expect(completed.canTransitionTo(PaymentStatusValue.CANCELLED)).toBe(true)
      })

      it('COMPLETED cannot transition to PENDING', () => {
        const completed = PaymentStatus.create(PaymentStatusValue.COMPLETED).getValue()
        expect(completed.canTransitionTo(PaymentStatusValue.PENDING)).toBe(false)
      })

      it('COMPLETED cannot transition to FAILED', () => {
        const completed = PaymentStatus.create(PaymentStatusValue.COMPLETED).getValue()
        expect(completed.canTransitionTo(PaymentStatusValue.FAILED)).toBe(false)
      })

      it('FAILED cannot transition to any status', () => {
        const failed = PaymentStatus.create(PaymentStatusValue.FAILED).getValue()
        expect(failed.canTransitionTo(PaymentStatusValue.PENDING)).toBe(false)
        expect(failed.canTransitionTo(PaymentStatusValue.COMPLETED)).toBe(false)
        expect(failed.canTransitionTo(PaymentStatusValue.CANCELLED)).toBe(false)
      })

      it('CANCELLED cannot transition to any status', () => {
        const cancelled = PaymentStatus.create(PaymentStatusValue.CANCELLED).getValue()
        expect(cancelled.canTransitionTo(PaymentStatusValue.PENDING)).toBe(false)
        expect(cancelled.canTransitionTo(PaymentStatusValue.COMPLETED)).toBe(false)
        expect(cancelled.canTransitionTo(PaymentStatusValue.FAILED)).toBe(false)
      })
    })

    describe('transitionTo', () => {
      it('should successfully transition from PENDING to COMPLETED', () => {
        const pending = PaymentStatus.pending()

        const result = pending.transitionTo(PaymentStatusValue.COMPLETED)

        expect(result.isOk()).toBe(true)
        expect(result.getValue().value).toBe(PaymentStatusValue.COMPLETED)
      })

      it('should successfully transition from PENDING to FAILED', () => {
        const pending = PaymentStatus.pending()

        const result = pending.transitionTo(PaymentStatusValue.FAILED)

        expect(result.isOk()).toBe(true)
        expect(result.getValue().value).toBe(PaymentStatusValue.FAILED)
      })

      it('should successfully transition from COMPLETED to CANCELLED', () => {
        const completed = PaymentStatus.create(PaymentStatusValue.COMPLETED).getValue()

        const result = completed.transitionTo(PaymentStatusValue.CANCELLED)

        expect(result.isOk()).toBe(true)
        expect(result.getValue().value).toBe(PaymentStatusValue.CANCELLED)
      })

      it('should fail transition from PENDING to CANCELLED', () => {
        const pending = PaymentStatus.pending()

        const result = pending.transitionTo(PaymentStatusValue.CANCELLED)

        expect(result.isErr()).toBe(true)
        expect(result.getError()).toBeInstanceOf(BusinessRuleError)
      })

      it('should fail transition from FAILED to any status', () => {
        const failed = PaymentStatus.create(PaymentStatusValue.FAILED).getValue()

        const result = failed.transitionTo(PaymentStatusValue.COMPLETED)

        expect(result.isErr()).toBe(true)
        expect(result.getError()).toBeInstanceOf(BusinessRuleError)
      })

      it('should return new PaymentStatus instance (immutability)', () => {
        const pending = PaymentStatus.pending()

        const result = pending.transitionTo(PaymentStatusValue.COMPLETED)

        expect(result.isOk()).toBe(true)
        expect(pending.value).toBe(PaymentStatusValue.PENDING) // Original unchanged
        expect(result.getValue().value).toBe(PaymentStatusValue.COMPLETED)
      })
    })
  })

  describe('PaymentStatus.equals', () => {
    it('should return true for same status', () => {
      const status1 = PaymentStatus.pending()
      const status2 = PaymentStatus.pending()

      expect(status1.equals(status2)).toBe(true)
    })

    it('should return false for different statuses', () => {
      const pending = PaymentStatus.pending()
      const completed = PaymentStatus.create(PaymentStatusValue.COMPLETED).getValue()

      expect(pending.equals(completed)).toBe(false)
    })
  })

  describe('PaymentStatus serialization', () => {
    it('should serialize to string', () => {
      const status = PaymentStatus.pending()

      expect(status.toString()).toBe('pending')
    })

    it('should serialize to JSON', () => {
      const status = PaymentStatus.create(PaymentStatusValue.COMPLETED).getValue()

      const json = JSON.stringify({ status })

      expect(json).toContain('completed')
    })
  })
})
