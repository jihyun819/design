/**
 * InternalReview Entity Tests
 */

import { InternalReview, Rating } from '@/domain/review'
import { UserId } from '@/domain/value-objects'

describe('InternalReview', () => {
  // Helper to create valid input
  const createValidInput = () => ({
    userId: UserId.fromTrustedSource('user-123'),
    reportId: 'report-456',
    rating: Rating.fromTrustedSource(5),
    comment: '정말 정확한 운세 분석이었습니다! 추천합니다.',
    isPublic: true,
  })

  describe('create', () => {
    it('should create valid InternalReview', () => {
      const input = createValidInput()
      const result = InternalReview.create(input)
      expect(result.isOk()).toBe(true)

      const review = result.getValue()
      expect(review.userId.value).toBe('user-123')
      expect(review.reportId).toBe(input.reportId)
      expect(review.rating.value).toBe(5)
      expect(review.comment).toBe(input.comment)
      expect(review.isPublic).toBe(true)
      expect(review.id).toBeDefined()
      expect(review.createdAt).toBeInstanceOf(Date)
    })

    it('should create review with minimum rating', () => {
      const input = { ...createValidInput(), rating: Rating.fromTrustedSource(1) }
      const result = InternalReview.create(input)
      expect(result.isOk()).toBe(true)
      expect(result.getValue().rating.value).toBe(1)
    })

    it('should create review with isPublic false', () => {
      const input = { ...createValidInput(), isPublic: false }
      const result = InternalReview.create(input)
      expect(result.isOk()).toBe(true)
      expect(result.getValue().isPublic).toBe(false)
    })

    it('should reject empty reportId', () => {
      const input = { ...createValidInput(), reportId: '' }
      const result = InternalReview.create(input)
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('보고서')
    })

    it('should reject comment shorter than 10 characters', () => {
      const input = { ...createValidInput(), comment: '짧은글' }
      const result = InternalReview.create(input)
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('10자')
    })

    it('should reject comment longer than 500 characters', () => {
      const input = { ...createValidInput(), comment: '가'.repeat(501) }
      const result = InternalReview.create(input)
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('500자')
    })
  })

  describe('fromPersistence', () => {
    it('should reconstruct review from database row', () => {
      const row = {
        id: 'review-123',
        user_id: 'user-456',
        report_id: 'report-789',
        rating: 4,
        comment: 'Great service! Very accurate.',
        is_public: true,
        created_at: '2024-01-15T10:00:00Z',
      }

      const review = InternalReview.fromPersistence(row)
      expect(review.id.value).toBe(row.id)
      expect(review.userId.value).toBe(row.user_id)
      expect(review.reportId).toBe(row.report_id)
      expect(review.rating.value).toBe(row.rating)
      expect(review.comment).toBe(row.comment)
      expect(review.isPublic).toBe(row.is_public)
      expect(review.createdAt).toEqual(new Date(row.created_at))
    })

    it('should handle null comment', () => {
      const row = {
        id: 'review-123',
        user_id: 'user-456',
        report_id: 'report-789',
        rating: 3,
        comment: null,
        is_public: false,
        created_at: '2024-01-15T10:00:00Z',
      }

      const review = InternalReview.fromPersistence(row)
      expect(review.comment).toBeNull()
    })
  })

  describe('toPersistence', () => {
    it('should convert review to database row format', () => {
      const input = createValidInput()
      const result = InternalReview.create(input)
      const review = result.getValue()
      const row = review.toPersistence()

      expect(row.id).toBe(review.id.value)
      expect(row.user_id).toBe('user-123')
      expect(row.report_id).toBe(input.reportId)
      expect(row.rating).toBe(5)
      expect(row.comment).toBe(input.comment)
      expect(row.is_public).toBe(true)
      expect(row.created_at).toBe(review.createdAt.toISOString())
    })
  })

  describe('togglePublic', () => {
    it('should toggle public state from true to false', () => {
      const input = { ...createValidInput(), isPublic: true }
      const result = InternalReview.create(input)
      const review = result.getValue()

      expect(review.isPublic).toBe(true)
      review.togglePublic()
      expect(review.isPublic).toBe(false)
    })

    it('should toggle public state from false to true', () => {
      const input = { ...createValidInput(), isPublic: false }
      const result = InternalReview.create(input)
      const review = result.getValue()

      expect(review.isPublic).toBe(false)
      review.togglePublic()
      expect(review.isPublic).toBe(true)
    })
  })

  describe('setPublic', () => {
    it('should set public state', () => {
      const input = createValidInput()
      const result = InternalReview.create(input)
      const review = result.getValue()

      review.setPublic(false)
      expect(review.isPublic).toBe(false)

      review.setPublic(true)
      expect(review.isPublic).toBe(true)
    })
  })

  describe('isOwnedBy', () => {
    it('should return true for owner', () => {
      const input = createValidInput()
      const result = InternalReview.create(input)
      const review = result.getValue()

      expect(review.isOwnedBy(UserId.fromTrustedSource('user-123'))).toBe(true)
    })

    it('should return false for non-owner', () => {
      const input = createValidInput()
      const result = InternalReview.create(input)
      const review = result.getValue()

      expect(review.isOwnedBy(UserId.fromTrustedSource('other-user'))).toBe(false)
    })
  })

  describe('equals', () => {
    it('should return true for same review', () => {
      const result = InternalReview.create(createValidInput())
      const review = result.getValue()
      expect(review.equals(review)).toBe(true)
    })

    it('should return false for different reviews', () => {
      const r1 = InternalReview.create(createValidInput()).getValue()
      const r2 = InternalReview.create(createValidInput()).getValue()
      expect(r1.equals(r2)).toBe(false) // different IDs
    })
  })
})
