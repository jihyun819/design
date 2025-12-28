/**
 * TransactionType Value Object Tests
 */

import { TransactionType, TransactionTypeValue } from '@/domain/points'

describe('TransactionType', () => {
  describe('create', () => {
    it('should create TransactionType for each valid value', () => {
      const validTypes = [
        TransactionTypeValue.BLOG_REVIEW,
        TransactionTypeValue.INTERNAL_REVIEW,
        TransactionTypeValue.REFERRAL,
        TransactionTypeValue.ADMIN_GRANT,
        TransactionTypeValue.GIFTI_EXCHANGE,
        TransactionTypeValue.ADJUSTMENT,
      ]

      validTypes.forEach((type) => {
        const result = TransactionType.create(type)
        expect(result.isOk()).toBe(true)
        expect(result.getValue().value).toBe(type)
      })
    })

    it('should reject invalid transaction type', () => {
      const result = TransactionType.create('invalid_type')
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('유효하지 않은')
    })

    it('should reject empty value', () => {
      const result = TransactionType.create('')
      expect(result.isErr()).toBe(true)
    })
  })

  describe('fromTrustedSource', () => {
    it('should create TransactionType without validation', () => {
      const type = TransactionType.fromTrustedSource(TransactionTypeValue.BLOG_REVIEW)
      expect(type.value).toBe(TransactionTypeValue.BLOG_REVIEW)
    })
  })

  describe('factory methods', () => {
    it('should create blog review type', () => {
      const type = TransactionType.blogReview()
      expect(type.value).toBe(TransactionTypeValue.BLOG_REVIEW)
    })

    it('should create internal review type', () => {
      const type = TransactionType.internalReview()
      expect(type.value).toBe(TransactionTypeValue.INTERNAL_REVIEW)
    })

    it('should create referral type', () => {
      const type = TransactionType.referral()
      expect(type.value).toBe(TransactionTypeValue.REFERRAL)
    })

    it('should create admin grant type', () => {
      const type = TransactionType.adminGrant()
      expect(type.value).toBe(TransactionTypeValue.ADMIN_GRANT)
    })

    it('should create gifti exchange type', () => {
      const type = TransactionType.giftiExchange()
      expect(type.value).toBe(TransactionTypeValue.GIFTI_EXCHANGE)
    })

    it('should create adjustment type', () => {
      const type = TransactionType.adjustment()
      expect(type.value).toBe(TransactionTypeValue.ADJUSTMENT)
    })
  })

  describe('type checking methods', () => {
    it('should identify blog review type', () => {
      const type = TransactionType.blogReview()
      expect(type.isBlogReview()).toBe(true)
      expect(type.isInternalReview()).toBe(false)
      expect(type.isReviewRelated()).toBe(true)
    })

    it('should identify internal review type', () => {
      const type = TransactionType.internalReview()
      expect(type.isInternalReview()).toBe(true)
      expect(type.isBlogReview()).toBe(false)
      expect(type.isReviewRelated()).toBe(true)
    })

    it('should identify referral type', () => {
      const type = TransactionType.referral()
      expect(type.isReferral()).toBe(true)
      expect(type.isReviewRelated()).toBe(false)
    })

    it('should identify admin grant type', () => {
      const type = TransactionType.adminGrant()
      expect(type.isAdminGrant()).toBe(true)
    })

    it('should identify gifti exchange type', () => {
      const type = TransactionType.giftiExchange()
      expect(type.isGiftiExchange()).toBe(true)
      expect(type.isDebit()).toBe(true)
    })

    it('should identify adjustment type', () => {
      const type = TransactionType.adjustment()
      expect(type.isAdjustment()).toBe(true)
    })
  })

  describe('credit/debit identification', () => {
    it('should identify credit types', () => {
      const creditTypes = [
        TransactionType.blogReview(),
        TransactionType.internalReview(),
        TransactionType.referral(),
        TransactionType.adminGrant(),
        TransactionType.adjustment(), // 기본적으로 적립
      ]

      creditTypes.forEach((type) => {
        expect(type.isCredit()).toBe(true)
        expect(type.isDebit()).toBe(false)
      })
    })

    it('should identify debit types', () => {
      const type = TransactionType.giftiExchange()
      expect(type.isDebit()).toBe(true)
      expect(type.isCredit()).toBe(false)
    })
  })

  describe('label and description', () => {
    it('should return Korean label for each type', () => {
      const expectedLabels: Record<TransactionTypeValue, string> = {
        [TransactionTypeValue.BLOG_REVIEW]: '블로그 리뷰',
        [TransactionTypeValue.INTERNAL_REVIEW]: '내부 리뷰',
        [TransactionTypeValue.REFERRAL]: '친구 초대',
        [TransactionTypeValue.ADMIN_GRANT]: '관리자 지급',
        [TransactionTypeValue.GIFTI_EXCHANGE]: '기프티콘 교환',
        [TransactionTypeValue.ADJUSTMENT]: '조정',
      }

      Object.entries(expectedLabels).forEach(([typeValue, label]) => {
        const type = TransactionType.fromTrustedSource(typeValue)
        expect(type.label).toBe(label)
      })
    })

    it('should return description', () => {
      const type = TransactionType.blogReview()
      expect(type.description).toContain('블로그')
    })
  })

  describe('equality', () => {
    it('should be equal for same type', () => {
      const a = TransactionType.blogReview()
      const b = TransactionType.blogReview()
      expect(a.equals(b)).toBe(true)
    })

    it('should not be equal for different types', () => {
      const a = TransactionType.blogReview()
      const b = TransactionType.referral()
      expect(a.equals(b)).toBe(false)
    })
  })

  describe('toString', () => {
    it('should return the value string', () => {
      const type = TransactionType.blogReview()
      expect(type.toString()).toBe('blog_review')
    })
  })
})
