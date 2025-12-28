/**
 * Rating Value Object Tests
 */

import { Rating } from '@/domain/review'

describe('Rating', () => {
  describe('create', () => {
    it('should create Rating with valid values (1-5)', () => {
      for (let i = 1; i <= 5; i++) {
        const result = Rating.create(i)
        expect(result.isOk()).toBe(true)
        expect(result.getValue().value).toBe(i)
      }
    })

    it('should reject zero', () => {
      const result = Rating.create(0)
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('1~5')
    })

    it('should reject negative value', () => {
      const result = Rating.create(-1)
      expect(result.isErr()).toBe(true)
    })

    it('should reject value greater than 5', () => {
      const result = Rating.create(6)
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('1~5')
    })

    it('should reject non-integer', () => {
      const result = Rating.create(3.5)
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('정수')
    })

    it('should reject null', () => {
      const result = Rating.create(null as unknown as number)
      expect(result.isErr()).toBe(true)
    })

    it('should reject NaN', () => {
      const result = Rating.create(NaN)
      expect(result.isErr()).toBe(true)
    })
  })

  describe('fromTrustedSource', () => {
    it('should create Rating without validation', () => {
      const rating = Rating.fromTrustedSource(4)
      expect(rating.value).toBe(4)
    })
  })

  describe('getLevel', () => {
    it('should return excellent for 5 stars', () => {
      const rating = Rating.fromTrustedSource(5)
      expect(rating.getLevel()).toBe('excellent')
    })

    it('should return good for 4 stars', () => {
      const rating = Rating.fromTrustedSource(4)
      expect(rating.getLevel()).toBe('good')
    })

    it('should return fair for 3 stars', () => {
      const rating = Rating.fromTrustedSource(3)
      expect(rating.getLevel()).toBe('fair')
    })

    it('should return poor for 2 stars or less', () => {
      expect(Rating.fromTrustedSource(2).getLevel()).toBe('poor')
      expect(Rating.fromTrustedSource(1).getLevel()).toBe('poor')
    })
  })

  describe('toStars', () => {
    it('should return correct star array for 5 stars', () => {
      const rating = Rating.fromTrustedSource(5)
      expect(rating.toStars()).toEqual([true, true, true, true, true])
    })

    it('should return correct star array for 3 stars', () => {
      const rating = Rating.fromTrustedSource(3)
      expect(rating.toStars()).toEqual([true, true, true, false, false])
    })

    it('should return correct star array for 1 star', () => {
      const rating = Rating.fromTrustedSource(1)
      expect(rating.toStars()).toEqual([true, false, false, false, false])
    })
  })

  describe('equality', () => {
    it('should be equal for same rating', () => {
      const a = Rating.fromTrustedSource(4)
      const b = Rating.fromTrustedSource(4)
      expect(a.equals(b)).toBe(true)
    })

    it('should not be equal for different ratings', () => {
      const a = Rating.fromTrustedSource(4)
      const b = Rating.fromTrustedSource(3)
      expect(a.equals(b)).toBe(false)
    })
  })

  describe('toString', () => {
    it('should return formatted string', () => {
      const rating = Rating.fromTrustedSource(4)
      expect(rating.toString()).toBe('4점')
    })
  })
})
