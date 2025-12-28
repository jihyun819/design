/**
 * ExchangeStatus Value Object 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 *
 * 상태 전이 규칙:
 * - pending -> processing (API 호출 시작)
 * - processing -> completed (성공)
 * - processing -> failed (실패)
 * - failed -> processing (재시도 가능)
 */

import {
  ExchangeStatus,
  ExchangeStatusValue,
} from '@/domain/giftshop/value-objects/ExchangeStatus'
import { BusinessRuleError, ValidationError } from '@/domain/errors'

describe('ExchangeStatus Value Object', () => {
  describe('ExchangeStatus.create', () => {
    it('should create ExchangeStatus with PENDING', () => {
      // Arrange & Act
      const result = ExchangeStatus.create(ExchangeStatusValue.PENDING)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(ExchangeStatusValue.PENDING)
    })

    it('should create ExchangeStatus with PROCESSING', () => {
      // Arrange & Act
      const result = ExchangeStatus.create(ExchangeStatusValue.PROCESSING)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(ExchangeStatusValue.PROCESSING)
    })

    it('should create ExchangeStatus with COMPLETED', () => {
      // Arrange & Act
      const result = ExchangeStatus.create(ExchangeStatusValue.COMPLETED)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(ExchangeStatusValue.COMPLETED)
    })

    it('should create ExchangeStatus with FAILED', () => {
      // Arrange & Act
      const result = ExchangeStatus.create(ExchangeStatusValue.FAILED)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(ExchangeStatusValue.FAILED)
    })
  })

  describe('ExchangeStatus.pending', () => {
    it('should create PENDING status', () => {
      // Act
      const status = ExchangeStatus.pending()

      // Assert
      expect(status.value).toBe(ExchangeStatusValue.PENDING)
      expect(status.isPending()).toBe(true)
    })
  })

  describe('ExchangeStatus.fromString', () => {
    it('should create from lowercase string', () => {
      // Act
      const result = ExchangeStatus.fromString('pending')

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(ExchangeStatusValue.PENDING)
    })

    it('should create from uppercase string', () => {
      // Act
      const result = ExchangeStatus.fromString('COMPLETED')

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(ExchangeStatusValue.COMPLETED)
    })

    it('should fail for invalid status string', () => {
      // Act
      const result = ExchangeStatus.fromString('invalid')

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })
  })

  describe('ExchangeStatus state checks', () => {
    it('isPending should return true only for PENDING', () => {
      const pending = ExchangeStatus.pending()
      const processing = ExchangeStatus.create(ExchangeStatusValue.PROCESSING).getValue()

      expect(pending.isPending()).toBe(true)
      expect(processing.isPending()).toBe(false)
    })

    it('isProcessing should return true only for PROCESSING', () => {
      const pending = ExchangeStatus.pending()
      const processing = ExchangeStatus.create(ExchangeStatusValue.PROCESSING).getValue()

      expect(processing.isProcessing()).toBe(true)
      expect(pending.isProcessing()).toBe(false)
    })

    it('isCompleted should return true only for COMPLETED', () => {
      const completed = ExchangeStatus.create(ExchangeStatusValue.COMPLETED).getValue()
      const pending = ExchangeStatus.pending()

      expect(completed.isCompleted()).toBe(true)
      expect(pending.isCompleted()).toBe(false)
    })

    it('isFailed should return true only for FAILED', () => {
      const failed = ExchangeStatus.create(ExchangeStatusValue.FAILED).getValue()
      const pending = ExchangeStatus.pending()

      expect(failed.isFailed()).toBe(true)
      expect(pending.isFailed()).toBe(false)
    })

    it('isFinal should return true for COMPLETED only', () => {
      const pending = ExchangeStatus.pending()
      const processing = ExchangeStatus.create(ExchangeStatusValue.PROCESSING).getValue()
      const completed = ExchangeStatus.create(ExchangeStatusValue.COMPLETED).getValue()
      const failed = ExchangeStatus.create(ExchangeStatusValue.FAILED).getValue()

      expect(pending.isFinal()).toBe(false)
      expect(processing.isFinal()).toBe(false)
      expect(completed.isFinal()).toBe(true)
      expect(failed.isFinal()).toBe(false) // Failed can retry
    })

    it('canRetry should return true only for FAILED', () => {
      const pending = ExchangeStatus.pending()
      const processing = ExchangeStatus.create(ExchangeStatusValue.PROCESSING).getValue()
      const completed = ExchangeStatus.create(ExchangeStatusValue.COMPLETED).getValue()
      const failed = ExchangeStatus.create(ExchangeStatusValue.FAILED).getValue()

      expect(failed.canRetry()).toBe(true)
      expect(pending.canRetry()).toBe(false)
      expect(processing.canRetry()).toBe(false)
      expect(completed.canRetry()).toBe(false)
    })
  })

  describe('ExchangeStatus transitions', () => {
    describe('canTransitionTo', () => {
      it('PENDING can transition to PROCESSING', () => {
        const pending = ExchangeStatus.pending()
        expect(pending.canTransitionTo(ExchangeStatusValue.PROCESSING)).toBe(true)
      })

      it('PENDING cannot transition to COMPLETED', () => {
        const pending = ExchangeStatus.pending()
        expect(pending.canTransitionTo(ExchangeStatusValue.COMPLETED)).toBe(false)
      })

      it('PENDING cannot transition to FAILED', () => {
        const pending = ExchangeStatus.pending()
        expect(pending.canTransitionTo(ExchangeStatusValue.FAILED)).toBe(false)
      })

      it('PROCESSING can transition to COMPLETED', () => {
        const processing = ExchangeStatus.create(ExchangeStatusValue.PROCESSING).getValue()
        expect(processing.canTransitionTo(ExchangeStatusValue.COMPLETED)).toBe(true)
      })

      it('PROCESSING can transition to FAILED', () => {
        const processing = ExchangeStatus.create(ExchangeStatusValue.PROCESSING).getValue()
        expect(processing.canTransitionTo(ExchangeStatusValue.FAILED)).toBe(true)
      })

      it('PROCESSING cannot transition to PENDING', () => {
        const processing = ExchangeStatus.create(ExchangeStatusValue.PROCESSING).getValue()
        expect(processing.canTransitionTo(ExchangeStatusValue.PENDING)).toBe(false)
      })

      it('FAILED can transition to PROCESSING (retry)', () => {
        const failed = ExchangeStatus.create(ExchangeStatusValue.FAILED).getValue()
        expect(failed.canTransitionTo(ExchangeStatusValue.PROCESSING)).toBe(true)
      })

      it('FAILED cannot transition to COMPLETED', () => {
        const failed = ExchangeStatus.create(ExchangeStatusValue.FAILED).getValue()
        expect(failed.canTransitionTo(ExchangeStatusValue.COMPLETED)).toBe(false)
      })

      it('COMPLETED cannot transition to any status', () => {
        const completed = ExchangeStatus.create(ExchangeStatusValue.COMPLETED).getValue()
        expect(completed.canTransitionTo(ExchangeStatusValue.PENDING)).toBe(false)
        expect(completed.canTransitionTo(ExchangeStatusValue.PROCESSING)).toBe(false)
        expect(completed.canTransitionTo(ExchangeStatusValue.FAILED)).toBe(false)
      })
    })

    describe('transitionTo', () => {
      it('should successfully transition from PENDING to PROCESSING', () => {
        const pending = ExchangeStatus.pending()

        const result = pending.transitionTo(ExchangeStatusValue.PROCESSING)

        expect(result.isOk()).toBe(true)
        expect(result.getValue().value).toBe(ExchangeStatusValue.PROCESSING)
      })

      it('should successfully transition from PROCESSING to COMPLETED', () => {
        const processing = ExchangeStatus.create(ExchangeStatusValue.PROCESSING).getValue()

        const result = processing.transitionTo(ExchangeStatusValue.COMPLETED)

        expect(result.isOk()).toBe(true)
        expect(result.getValue().value).toBe(ExchangeStatusValue.COMPLETED)
      })

      it('should successfully transition from PROCESSING to FAILED', () => {
        const processing = ExchangeStatus.create(ExchangeStatusValue.PROCESSING).getValue()

        const result = processing.transitionTo(ExchangeStatusValue.FAILED)

        expect(result.isOk()).toBe(true)
        expect(result.getValue().value).toBe(ExchangeStatusValue.FAILED)
      })

      it('should successfully transition from FAILED to PROCESSING (retry)', () => {
        const failed = ExchangeStatus.create(ExchangeStatusValue.FAILED).getValue()

        const result = failed.transitionTo(ExchangeStatusValue.PROCESSING)

        expect(result.isOk()).toBe(true)
        expect(result.getValue().value).toBe(ExchangeStatusValue.PROCESSING)
      })

      it('should fail transition from PENDING to COMPLETED', () => {
        const pending = ExchangeStatus.pending()

        const result = pending.transitionTo(ExchangeStatusValue.COMPLETED)

        expect(result.isErr()).toBe(true)
        expect(result.getError()).toBeInstanceOf(BusinessRuleError)
      })

      it('should fail transition from COMPLETED to any status', () => {
        const completed = ExchangeStatus.create(ExchangeStatusValue.COMPLETED).getValue()

        const result = completed.transitionTo(ExchangeStatusValue.PROCESSING)

        expect(result.isErr()).toBe(true)
        expect(result.getError()).toBeInstanceOf(BusinessRuleError)
      })

      it('should return new ExchangeStatus instance (immutability)', () => {
        const pending = ExchangeStatus.pending()

        const result = pending.transitionTo(ExchangeStatusValue.PROCESSING)

        expect(result.isOk()).toBe(true)
        expect(pending.value).toBe(ExchangeStatusValue.PENDING) // Original unchanged
        expect(result.getValue().value).toBe(ExchangeStatusValue.PROCESSING)
      })
    })
  })

  describe('ExchangeStatus.equals', () => {
    it('should return true for same status', () => {
      const status1 = ExchangeStatus.pending()
      const status2 = ExchangeStatus.pending()

      expect(status1.equals(status2)).toBe(true)
    })

    it('should return false for different statuses', () => {
      const pending = ExchangeStatus.pending()
      const completed = ExchangeStatus.create(ExchangeStatusValue.COMPLETED).getValue()

      expect(pending.equals(completed)).toBe(false)
    })
  })

  describe('ExchangeStatus serialization', () => {
    it('should serialize to string', () => {
      const status = ExchangeStatus.pending()

      expect(status.toString()).toBe('pending')
    })

    it('should serialize to JSON', () => {
      const status = ExchangeStatus.create(ExchangeStatusValue.COMPLETED).getValue()

      const json = JSON.stringify({ status })

      expect(json).toContain('completed')
    })
  })
})
