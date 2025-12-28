/**
 * ExternalReviewStatus Value Object Tests
 * Tests the state machine transitions for external review workflow
 */

import { ExternalReviewStatus, ExternalReviewStatusValue } from '@/domain/review'

describe('ExternalReviewStatus', () => {
  describe('create', () => {
    it('should create status for all valid values', () => {
      const validStatuses = [
        ExternalReviewStatusValue.PENDING,
        ExternalReviewStatusValue.PENDING_VERIFICATION,
        ExternalReviewStatusValue.VERIFIED,
        ExternalReviewStatusValue.MANUAL_REVIEW,
        ExternalReviewStatusValue.APPROVED,
        ExternalReviewStatusValue.REJECTED,
      ]

      validStatuses.forEach((status) => {
        const result = ExternalReviewStatus.create(status)
        expect(result.isOk()).toBe(true)
        expect(result.getValue().value).toBe(status)
      })
    })

    it('should reject invalid status', () => {
      const result = ExternalReviewStatus.create('invalid')
      expect(result.isErr()).toBe(true)
    })

    it('should reject empty status', () => {
      const result = ExternalReviewStatus.create('')
      expect(result.isErr()).toBe(true)
    })
  })

  describe('factory methods', () => {
    it('should create PENDING status', () => {
      const status = ExternalReviewStatus.pending()
      expect(status.value).toBe(ExternalReviewStatusValue.PENDING)
    })

    it('should create PENDING_VERIFICATION status', () => {
      const status = ExternalReviewStatus.pendingVerification()
      expect(status.value).toBe(ExternalReviewStatusValue.PENDING_VERIFICATION)
    })

    it('should create VERIFIED status', () => {
      const status = ExternalReviewStatus.verified()
      expect(status.value).toBe(ExternalReviewStatusValue.VERIFIED)
    })

    it('should create MANUAL_REVIEW status', () => {
      const status = ExternalReviewStatus.manualReview()
      expect(status.value).toBe(ExternalReviewStatusValue.MANUAL_REVIEW)
    })

    it('should create APPROVED status', () => {
      const status = ExternalReviewStatus.approved()
      expect(status.value).toBe(ExternalReviewStatusValue.APPROVED)
    })

    it('should create REJECTED status', () => {
      const status = ExternalReviewStatus.rejected()
      expect(status.value).toBe(ExternalReviewStatusValue.REJECTED)
    })
  })

  describe('state machine transitions', () => {
    describe('from PENDING', () => {
      it('should allow transition to PENDING_VERIFICATION', () => {
        const status = ExternalReviewStatus.pending()
        const nextStatus = ExternalReviewStatus.pendingVerification()
        const result = status.transitionTo(nextStatus)
        expect(result.isOk()).toBe(true)
        expect(result.getValue().value).toBe(ExternalReviewStatusValue.PENDING_VERIFICATION)
      })

      it('should allow transition to VERIFIED (direct)', () => {
        const status = ExternalReviewStatus.pending()
        const result = status.transitionTo(ExternalReviewStatus.verified())
        expect(result.isOk()).toBe(true)
      })

      it('should allow transition to MANUAL_REVIEW', () => {
        const status = ExternalReviewStatus.pending()
        const result = status.transitionTo(ExternalReviewStatus.manualReview())
        expect(result.isOk()).toBe(true)
      })

      it('should NOT allow transition to APPROVED', () => {
        const status = ExternalReviewStatus.pending()
        const result = status.transitionTo(ExternalReviewStatus.approved())
        expect(result.isErr()).toBe(true)
        expect(result.getError().message).toContain('전이할 수 없습니다')
      })

      it('should NOT allow transition to REJECTED', () => {
        const status = ExternalReviewStatus.pending()
        const result = status.transitionTo(ExternalReviewStatus.rejected())
        expect(result.isErr()).toBe(true)
      })
    })

    describe('from PENDING_VERIFICATION', () => {
      const getStatus = () => ExternalReviewStatus.pendingVerification()

      it('should allow transition to VERIFIED', () => {
        const result = getStatus().transitionTo(ExternalReviewStatus.verified())
        expect(result.isOk()).toBe(true)
      })

      it('should allow transition to MANUAL_REVIEW', () => {
        const result = getStatus().transitionTo(ExternalReviewStatus.manualReview())
        expect(result.isOk()).toBe(true)
      })

      it('should NOT allow transition to APPROVED directly', () => {
        const result = getStatus().transitionTo(ExternalReviewStatus.approved())
        expect(result.isErr()).toBe(true)
      })
    })

    describe('from VERIFIED', () => {
      const getStatus = () => ExternalReviewStatus.verified()

      it('should allow transition to APPROVED', () => {
        const result = getStatus().transitionTo(ExternalReviewStatus.approved())
        expect(result.isOk()).toBe(true)
      })

      it('should allow transition to REJECTED', () => {
        const result = getStatus().transitionTo(ExternalReviewStatus.rejected())
        expect(result.isOk()).toBe(true)
      })

      it('should allow transition to MANUAL_REVIEW', () => {
        const result = getStatus().transitionTo(ExternalReviewStatus.manualReview())
        expect(result.isOk()).toBe(true)
      })

      it('should NOT allow transition back to PENDING', () => {
        const result = getStatus().transitionTo(ExternalReviewStatus.pending())
        expect(result.isErr()).toBe(true)
      })
    })

    describe('from MANUAL_REVIEW', () => {
      const getStatus = () => ExternalReviewStatus.manualReview()

      it('should allow transition to APPROVED', () => {
        const result = getStatus().transitionTo(ExternalReviewStatus.approved())
        expect(result.isOk()).toBe(true)
      })

      it('should allow transition to REJECTED', () => {
        const result = getStatus().transitionTo(ExternalReviewStatus.rejected())
        expect(result.isOk()).toBe(true)
      })
    })

    describe('from APPROVED (terminal state)', () => {
      const getStatus = () => ExternalReviewStatus.approved()

      it('should NOT allow any transitions', () => {
        const allNextStatuses = [
          ExternalReviewStatus.pending(),
          ExternalReviewStatus.pendingVerification(),
          ExternalReviewStatus.verified(),
          ExternalReviewStatus.manualReview(),
          ExternalReviewStatus.approved(),
          ExternalReviewStatus.rejected(),
        ]
        allNextStatuses.forEach((nextStatus) => {
          const result = getStatus().transitionTo(nextStatus)
          expect(result.isErr()).toBe(true)
        })
      })
    })

    describe('from REJECTED (terminal state)', () => {
      const getStatus = () => ExternalReviewStatus.rejected()

      it('should NOT allow any transitions', () => {
        const allNextStatuses = [
          ExternalReviewStatus.pending(),
          ExternalReviewStatus.pendingVerification(),
          ExternalReviewStatus.verified(),
          ExternalReviewStatus.manualReview(),
          ExternalReviewStatus.approved(),
          ExternalReviewStatus.rejected(),
        ]
        allNextStatuses.forEach((nextStatus) => {
          const result = getStatus().transitionTo(nextStatus)
          expect(result.isErr()).toBe(true)
        })
      })
    })
  })

  describe('canTransitionTo', () => {
    it('should return true for allowed transitions', () => {
      const pending = ExternalReviewStatus.pending()
      expect(pending.canTransitionTo(ExternalReviewStatus.pendingVerification())).toBe(true)
      expect(pending.canTransitionTo(ExternalReviewStatus.verified())).toBe(true)
    })

    it('should return false for disallowed transitions', () => {
      const pending = ExternalReviewStatus.pending()
      expect(pending.canTransitionTo(ExternalReviewStatus.approved())).toBe(false)
    })
  })

  describe('state checks', () => {
    it('should identify pending state', () => {
      const status = ExternalReviewStatus.pending()
      expect(status.isPending()).toBe(true)
      expect(status.isFinal()).toBe(false)
    })

    it('should identify pending verification state', () => {
      const status = ExternalReviewStatus.pendingVerification()
      expect(status.isPendingVerification()).toBe(true)
    })

    it('should identify verified state', () => {
      const status = ExternalReviewStatus.verified()
      expect(status.isVerified()).toBe(true)
      expect(status.needsReview()).toBe(true)
    })

    it('should identify manual review state', () => {
      const status = ExternalReviewStatus.manualReview()
      expect(status.isManualReview()).toBe(true)
      expect(status.needsReview()).toBe(true)
    })

    it('should identify approved state as terminal', () => {
      const status = ExternalReviewStatus.approved()
      expect(status.isApproved()).toBe(true)
      expect(status.isFinal()).toBe(true)
      expect(status.canAwardPoints()).toBe(true)
    })

    it('should identify rejected state as terminal', () => {
      const status = ExternalReviewStatus.rejected()
      expect(status.isRejected()).toBe(true)
      expect(status.isFinal()).toBe(true)
      expect(status.canAwardPoints()).toBe(false)
    })
  })

  describe('label and description', () => {
    it('should return Korean labels', () => {
      const expectedLabels: Record<ExternalReviewStatusValue, string> = {
        [ExternalReviewStatusValue.PENDING]: '대기',
        [ExternalReviewStatusValue.PENDING_VERIFICATION]: '검증 중',
        [ExternalReviewStatusValue.VERIFIED]: '검증 완료',
        [ExternalReviewStatusValue.MANUAL_REVIEW]: '수동 검토',
        [ExternalReviewStatusValue.APPROVED]: '승인',
        [ExternalReviewStatusValue.REJECTED]: '거부',
      }

      Object.entries(expectedLabels).forEach(([statusValue, label]) => {
        const status = ExternalReviewStatus.fromTrustedSource(statusValue)
        expect(status.label).toBe(label)
      })
    })

    it('should return description', () => {
      const status = ExternalReviewStatus.pending()
      expect(status.description).toBeDefined()
    })
  })

  describe('getNextPossibleStatuses', () => {
    it('should return possible transitions from PENDING', () => {
      const status = ExternalReviewStatus.pending()
      const possibleNext = status.getNextPossibleStatuses()

      expect(possibleNext.length).toBe(3)
      expect(possibleNext.some(s => s.isPendingVerification())).toBe(true)
      expect(possibleNext.some(s => s.isVerified())).toBe(true)
      expect(possibleNext.some(s => s.isManualReview())).toBe(true)
    })

    it('should return empty array for terminal states', () => {
      const approved = ExternalReviewStatus.approved()
      expect(approved.getNextPossibleStatuses()).toEqual([])
    })
  })

  describe('equality', () => {
    it('should be equal for same status', () => {
      const a = ExternalReviewStatus.pending()
      const b = ExternalReviewStatus.pending()
      expect(a.equals(b)).toBe(true)
    })

    it('should not be equal for different statuses', () => {
      const a = ExternalReviewStatus.pending()
      const b = ExternalReviewStatus.verified()
      expect(a.equals(b)).toBe(false)
    })
  })

  describe('toString', () => {
    it('should return the status value', () => {
      const status = ExternalReviewStatus.pending()
      expect(status.toString()).toBe('pending')
    })
  })
})
