/**
 * ExternalReview Entity Tests
 * Tests the complex state machine and business logic
 */

import { ExternalReview, ExternalReviewStatusValue, BlogUrl } from '@/domain/review'
import { UserId } from '@/domain/value-objects'

describe('ExternalReview', () => {
  // Helper to create valid input
  const createValidInput = () => ({
    userId: UserId.fromTrustedSource('user-123'),
    reportId: 'report-456',
    blogUrl: BlogUrl.fromTrustedSource('https://blog.naver.com/user/123456'),
  })

  describe('create', () => {
    it('should create valid ExternalReview', () => {
      const input = createValidInput()
      const result = ExternalReview.create(input)
      expect(result.isOk()).toBe(true)

      const review = result.getValue()
      expect(review.userId.value).toBe('user-123')
      expect(review.reportId).toBe('report-456')
      expect(review.blogUrl.value).toBe('https://blog.naver.com/user/123456')
      expect(review.status.value).toBe(ExternalReviewStatusValue.PENDING)
      expect(review.id).toBeDefined()
      expect(review.createdAt).toBeInstanceOf(Date)
    })

    it('should allow null reportId', () => {
      const input = {
        userId: UserId.fromTrustedSource('user-123'),
        blogUrl: BlogUrl.fromTrustedSource('https://blog.naver.com/user/123456'),
      }
      const result = ExternalReview.create(input)
      expect(result.isOk()).toBe(true)
      expect(result.getValue().reportId).toBeNull()
    })
  })

  describe('state transitions', () => {
    describe('startVerification', () => {
      it('should transition from PENDING to PENDING_VERIFICATION', () => {
        const result = ExternalReview.create(createValidInput())
        const review = result.getValue()

        const transitionResult = review.startVerification()
        expect(transitionResult.isOk()).toBe(true)
        expect(review.status.value).toBe(ExternalReviewStatusValue.PENDING_VERIFICATION)
        expect(review.retryCount).toBe(1)
      })

      it('should increment retry count on each call', () => {
        const result = ExternalReview.create(createValidInput())
        const review = result.getValue()

        review.startVerification()
        expect(review.retryCount).toBe(1)
      })
    })

    describe('completeVerification', () => {
      it('should transition to VERIFIED with tier calculation', () => {
        const result = ExternalReview.create(createValidInput())
        const review = result.getValue()
        review.startVerification()

        const tierCalculation = {
          tierId: 'standard',
          tierScore: 75,
          keywordsMatched: ['운세', '사주'],
          details: { quality: 'good' },
        }
        const extractedContent = { title: '리뷰 제목', content: '좋은 리뷰입니다' }

        const verifyResult = review.completeVerification(tierCalculation, extractedContent)
        expect(verifyResult.isOk()).toBe(true)
        expect(review.status.value).toBe(ExternalReviewStatusValue.VERIFIED)
        expect(review.tierCalculation).toEqual(tierCalculation)
        expect(review.titleExtracted).toBe('리뷰 제목')
        expect(review.contentExtracted).toBe('좋은 리뷰입니다')
        expect(review.verifiedAt).toBeInstanceOf(Date)
      })

      it('should fail if in terminal state (APPROVED)', () => {
        const result = ExternalReview.create(createValidInput())
        const review = result.getValue()
        review.startVerification()
        review.completeVerification(
          { tierId: 'standard', tierScore: 50, keywordsMatched: [] },
          { title: 'Title', content: 'Content' }
        )
        review.approve(3000)

        // Now try to complete verification again - should fail
        const verifyResult = review.completeVerification(
          { tierId: 'standard', tierScore: 75, keywordsMatched: [] },
          { title: 'New Title', content: 'New Content' }
        )
        expect(verifyResult.isErr()).toBe(true)
      })
    })

    describe('requireManualReview', () => {
      it('should transition to MANUAL_REVIEW from PENDING', () => {
        const result = ExternalReview.create(createValidInput())
        const review = result.getValue()

        const manualResult = review.requireManualReview('URL 접근 불가')
        expect(manualResult.isOk()).toBe(true)
        expect(review.status.value).toBe(ExternalReviewStatusValue.MANUAL_REVIEW)
        expect(review.adminComment).toBe('URL 접근 불가')
      })

      it('should transition to MANUAL_REVIEW from VERIFIED', () => {
        const result = ExternalReview.create(createValidInput())
        const review = result.getValue()
        review.startVerification()
        review.completeVerification(
          { tierId: 'standard', tierScore: 50, keywordsMatched: [] },
          { title: 'Title', content: 'Content' }
        )

        const manualResult = review.requireManualReview('추가 검토 필요')
        expect(manualResult.isOk()).toBe(true)
        expect(review.status.value).toBe(ExternalReviewStatusValue.MANUAL_REVIEW)
      })
    })

    describe('approve', () => {
      it('should transition to APPROVED from VERIFIED', () => {
        const result = ExternalReview.create(createValidInput())
        const review = result.getValue()
        review.startVerification()
        review.completeVerification(
          { tierId: 'premium', tierScore: 90, keywordsMatched: ['운세'] },
          { title: 'Title', content: 'Content' }
        )

        const approveResult = review.approve(6000, '우수 리뷰입니다')
        expect(approveResult.isOk()).toBe(true)
        expect(review.status.value).toBe(ExternalReviewStatusValue.APPROVED)
        expect(review.paybackAmount).toBe(6000)
        expect(review.paybackStatus).toBe('pending')
        expect(review.adminComment).toBe('우수 리뷰입니다')
      })

      it('should transition to APPROVED from MANUAL_REVIEW', () => {
        const result = ExternalReview.create(createValidInput())
        const review = result.getValue()
        review.requireManualReview('수동 검토')

        const approveResult = review.approve(3000)
        expect(approveResult.isOk()).toBe(true)
        expect(review.status.value).toBe(ExternalReviewStatusValue.APPROVED)
        expect(review.paybackAmount).toBe(3000)
      })

      it('should fail if not in approvable state', () => {
        const result = ExternalReview.create(createValidInput())
        const review = result.getValue()
        // Still in PENDING state

        const approveResult = review.approve(3000)
        expect(approveResult.isErr()).toBe(true)
      })
    })

    describe('reject', () => {
      it('should transition to REJECTED from VERIFIED', () => {
        const result = ExternalReview.create(createValidInput())
        const review = result.getValue()
        review.startVerification()
        review.completeVerification(
          { tierId: 'standard', tierScore: 50, keywordsMatched: [] },
          { title: 'Title', content: 'Content' }
        )

        const rejectResult = review.reject('리뷰 내용이 부적절합니다')
        expect(rejectResult.isOk()).toBe(true)
        expect(review.status.value).toBe(ExternalReviewStatusValue.REJECTED)
        expect(review.adminComment).toBe('리뷰 내용이 부적절합니다')
      })

      it('should transition to REJECTED from MANUAL_REVIEW', () => {
        const result = ExternalReview.create(createValidInput())
        const review = result.getValue()
        review.requireManualReview('수동 검토')

        const rejectResult = review.reject('가이드라인 위반')
        expect(rejectResult.isOk()).toBe(true)
        expect(review.status.value).toBe(ExternalReviewStatusValue.REJECTED)
      })
    })

    describe('markPointsPaid', () => {
      it('should mark points as paid for approved review', () => {
        const result = ExternalReview.create(createValidInput())
        const review = result.getValue()
        review.startVerification()
        review.completeVerification(
          { tierId: 'standard', tierScore: 50, keywordsMatched: [] },
          { title: 'Title', content: 'Content' }
        )
        review.approve(3000)

        expect(review.paybackStatus).toBe('pending')
        review.markPointsPaid()
        expect(review.paybackStatus).toBe('paid')
      })

      it('should not change if not in pending status', () => {
        const result = ExternalReview.create(createValidInput())
        const review = result.getValue()
        // Not approved, so paybackStatus is null

        review.markPointsPaid()
        expect(review.paybackStatus).toBeNull()
      })
    })
  })

  describe('fromPersistence', () => {
    it('should reconstruct review from database row', () => {
      const row = {
        id: 'review-123',
        user_id: 'user-456',
        report_id: 'report-789',
        blog_url: 'https://blog.naver.com/test/123',
        title_extracted: '리뷰 제목',
        content_extracted: '리뷰 내용',
        keyword_matched: ['운세', '사주'],
        status: 'approved',
        payback_amount: 6000,
        payback_status: 'paid',
        verified_at: '2024-01-15T11:00:00Z',
        admin_comment: '승인',
        auto_tier_id: 'premium',
        auto_tier_score: 85,
        tier_calculation: { quality: 'high' },
        retry_count: 1,
        last_retry_at: '2024-01-15T10:30:00Z',
        created_at: '2024-01-15T10:00:00Z',
      }

      const review = ExternalReview.fromPersistence(row)
      expect(review.id.value).toBe(row.id)
      expect(review.userId.value).toBe(row.user_id)
      expect(review.status.value).toBe('approved')
      expect(review.tierCalculation?.tierId).toBe('premium')
      expect(review.paybackAmount).toBe(6000)
      expect(review.paybackStatus).toBe('paid')
    })
  })

  describe('toPersistence', () => {
    it('should convert review to database row format', () => {
      const input = createValidInput()
      const result = ExternalReview.create(input)
      const review = result.getValue()
      const row = review.toPersistence()

      expect(row.id).toBe(review.id.value)
      expect(row.user_id).toBe('user-123')
      expect(row.report_id).toBe('report-456')
      expect(row.blog_url).toBe('https://blog.naver.com/user/123456')
      expect(row.status).toBe('pending')
      expect(row.tier_calculation).toBeNull()
    })
  })

  describe('business logic helpers', () => {
    it('should check canAwardPoints', () => {
      const result = ExternalReview.create(createValidInput())
      const review = result.getValue()

      // Not approved yet
      expect(review.canAwardPoints()).toBe(false)

      // Approve
      review.startVerification()
      review.completeVerification(
        { tierId: 'standard', tierScore: 50, keywordsMatched: [] },
        { title: 'Title', content: 'Content' }
      )
      review.approve(3000)

      expect(review.canAwardPoints()).toBe(true)

      // After points paid
      review.markPointsPaid()
      expect(review.canAwardPoints()).toBe(false)
    })

    it('should check canRetry', () => {
      const result = ExternalReview.create(createValidInput())
      const review = result.getValue()

      // Not in verification state
      expect(review.canRetry()).toBe(false)

      review.startVerification()
      expect(review.canRetry()).toBe(true)
    })

    it('should check isOwnedBy', () => {
      const result = ExternalReview.create(createValidInput())
      const review = result.getValue()

      expect(review.isOwnedBy(UserId.fromTrustedSource('user-123'))).toBe(true)
      expect(review.isOwnedBy(UserId.fromTrustedSource('other-user'))).toBe(false)
    })
  })

  describe('equals', () => {
    it('should return true for same review', () => {
      const result = ExternalReview.create(createValidInput())
      const review = result.getValue()
      expect(review.equals(review)).toBe(true)
    })

    it('should return false for different reviews', () => {
      const r1 = ExternalReview.create(createValidInput()).getValue()
      const r2 = ExternalReview.create(createValidInput()).getValue()
      expect(r1.equals(r2)).toBe(false)
    })
  })
})
