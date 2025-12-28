/**
 * PointTransaction Entity Tests
 */

import { PointTransaction, PointAmount, TransactionType, TransactionTypeValue } from '@/domain/points'
import { UserId } from '@/domain/value-objects'

describe('PointTransaction', () => {
  // Helper to create valid input
  const createValidInput = () => ({
    userId: UserId.fromTrustedSource('user-123'),
    amount: PointAmount.fromTrustedSource(1000),
    balanceAfter: PointAmount.fromTrustedSource(5000),
    transactionType: TransactionType.blogReview(),
    description: '블로그 리뷰 포인트',
    referenceType: 'external_review',
    referenceId: 'review-456',
  })

  describe('create', () => {
    it('should create valid PointTransaction', () => {
      const input = createValidInput()
      const result = PointTransaction.create(input)
      expect(result.isOk()).toBe(true)

      const transaction = result.getValue()
      expect(transaction.userId.value).toBe('user-123')
      expect(transaction.amount.value).toBe(1000)
      expect(transaction.balanceAfter.value).toBe(5000)
      expect(transaction.transactionType.value).toBe(TransactionTypeValue.BLOG_REVIEW)
      expect(transaction.description).toBe('블로그 리뷰 포인트')
      expect(transaction.referenceId).toBe('review-456')
      expect(transaction.id).toBeDefined()
      expect(transaction.createdAt).toBeInstanceOf(Date)
    })

    it('should create transaction with negative amount for debit', () => {
      const input = {
        ...createValidInput(),
        amount: PointAmount.fromTrustedSource(-500),
        transactionType: TransactionType.giftiExchange(),
        description: '기프티콘 교환',
      }
      const result = PointTransaction.create(input)
      expect(result.isOk()).toBe(true)
      expect(result.getValue().amount.value).toBe(-500)
    })

    it('should reject empty description', () => {
      const input = { ...createValidInput(), description: '' }
      const result = PointTransaction.create(input)
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('설명')
    })

    it('should reject negative amount for credit type', () => {
      const input = {
        ...createValidInput(),
        amount: PointAmount.fromTrustedSource(-500),
        transactionType: TransactionType.blogReview(), // credit type
      }
      const result = PointTransaction.create(input)
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('양수')
    })

    it('should reject positive amount for debit type', () => {
      const input = {
        ...createValidInput(),
        amount: PointAmount.fromTrustedSource(500),
        transactionType: TransactionType.giftiExchange(), // debit type
      }
      const result = PointTransaction.create(input)
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('음수')
    })

    it('should allow empty referenceId', () => {
      const input = { ...createValidInput(), referenceId: undefined, referenceType: undefined }
      const result = PointTransaction.create(input)
      expect(result.isOk()).toBe(true)
      expect(result.getValue().referenceId).toBeNull()
    })
  })

  describe('fromPersistence', () => {
    it('should reconstruct transaction from database row', () => {
      const row = {
        id: 'txn-123',
        user_id: 'user-456',
        amount: 500,
        balance_after: 3000,
        transaction_type: 'blog_review',
        description: 'Test transaction',
        reference_type: 'external_review',
        reference_id: 'ref-789',
        metadata: null,
        created_at: '2024-01-15T10:00:00Z',
      }

      const transaction = PointTransaction.fromPersistence(row)
      expect(transaction.id.value).toBe(row.id)
      expect(transaction.userId.value).toBe(row.user_id)
      expect(transaction.amount.value).toBe(row.amount)
      expect(transaction.balanceAfter.value).toBe(row.balance_after)
      expect(transaction.transactionType.value).toBe(row.transaction_type)
      expect(transaction.description).toBe(row.description)
      expect(transaction.referenceId).toBe(row.reference_id)
      expect(transaction.createdAt).toEqual(new Date(row.created_at))
    })

    it('should handle null reference_id', () => {
      const row = {
        id: 'txn-123',
        user_id: 'user-456',
        amount: 500,
        balance_after: 2000,
        transaction_type: 'internal_review',
        description: 'Test',
        reference_type: null,
        reference_id: null,
        metadata: null,
        created_at: '2024-01-15T10:00:00Z',
      }

      const transaction = PointTransaction.fromPersistence(row)
      expect(transaction.referenceId).toBeNull()
    })
  })

  describe('toPersistence', () => {
    it('should convert transaction to database row format', () => {
      const input = createValidInput()
      const result = PointTransaction.create(input)
      const transaction = result.getValue()
      const row = transaction.toPersistence()

      expect(row.id).toBe(transaction.id.value)
      expect(row.user_id).toBe('user-123')
      expect(row.amount).toBe(1000)
      expect(row.balance_after).toBe(5000)
      expect(row.transaction_type).toBe('blog_review')
      expect(row.description).toBe('블로그 리뷰 포인트')
      expect(row.reference_id).toBe('review-456')
      expect(row.created_at).toBe(transaction.createdAt.toISOString())
    })
  })

  describe('isCredit / isDebit', () => {
    it('should identify credit transaction', () => {
      const input = createValidInput()
      const result = PointTransaction.create(input)
      const transaction = result.getValue()
      expect(transaction.isCredit()).toBe(true)
      expect(transaction.isDebit()).toBe(false)
    })

    it('should identify debit transaction', () => {
      const input = {
        ...createValidInput(),
        amount: PointAmount.fromTrustedSource(-500),
        transactionType: TransactionType.giftiExchange(),
      }
      const result = PointTransaction.create(input)
      const transaction = result.getValue()
      expect(transaction.isDebit()).toBe(true)
      expect(transaction.isCredit()).toBe(false)
    })
  })

  describe('hasReference', () => {
    it('should return true when reference matches', () => {
      const input = createValidInput()
      const result = PointTransaction.create(input)
      const transaction = result.getValue()

      expect(transaction.hasReference('external_review', 'review-456')).toBe(true)
    })

    it('should return false when reference does not match', () => {
      const input = createValidInput()
      const result = PointTransaction.create(input)
      const transaction = result.getValue()

      expect(transaction.hasReference('external_review', 'other-id')).toBe(false)
      expect(transaction.hasReference('other-type', 'review-456')).toBe(false)
    })
  })

  describe('isReviewRelated', () => {
    it('should return true for review-related transactions', () => {
      const blogReview = PointTransaction.create(createValidInput()).getValue()
      expect(blogReview.isReviewRelated()).toBe(true)

      const internalReview = PointTransaction.create({
        ...createValidInput(),
        transactionType: TransactionType.internalReview(),
      }).getValue()
      expect(internalReview.isReviewRelated()).toBe(true)
    })

    it('should return false for non-review transactions', () => {
      const referral = PointTransaction.create({
        ...createValidInput(),
        transactionType: TransactionType.referral(),
      }).getValue()
      expect(referral.isReviewRelated()).toBe(false)
    })
  })

  describe('equals', () => {
    it('should return true for same transaction', () => {
      const transaction = PointTransaction.create(createValidInput()).getValue()
      expect(transaction.equals(transaction)).toBe(true)
    })

    it('should return false for different transactions', () => {
      const t1 = PointTransaction.create(createValidInput()).getValue()
      const t2 = PointTransaction.create(createValidInput()).getValue()
      expect(t1.equals(t2)).toBe(false) // different IDs
    })
  })
})
