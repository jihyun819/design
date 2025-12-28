/**
 * PointAmount Value Object Tests
 */

import { PointAmount } from '@/domain/points'

describe('PointAmount', () => {
  describe('create', () => {
    it('should create PointAmount with valid positive value', () => {
      const result = PointAmount.create(1000)
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(1000)
    })

    it('should create PointAmount with valid negative value', () => {
      const result = PointAmount.create(-500)
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(-500)
    })

    it('should create PointAmount with zero', () => {
      const result = PointAmount.create(0)
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(0)
    })

    it('should reject null value', () => {
      const result = PointAmount.create(null as unknown as number)
      expect(result.isErr()).toBe(true)
    })

    it('should reject non-integer value', () => {
      const result = PointAmount.create(100.5)
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('정수')
    })

    it('should reject NaN', () => {
      const result = PointAmount.create(NaN)
      expect(result.isErr()).toBe(true)
    })

    it('should reject Infinity', () => {
      const result = PointAmount.create(Infinity)
      expect(result.isErr()).toBe(true)
    })
  })

  describe('createPositive', () => {
    it('should create positive PointAmount', () => {
      const result = PointAmount.createPositive(500)
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(500)
    })

    it('should reject zero', () => {
      const result = PointAmount.createPositive(0)
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('양수')
    })

    it('should reject negative value', () => {
      const result = PointAmount.createPositive(-100)
      expect(result.isErr()).toBe(true)
    })
  })

  describe('createNegative', () => {
    it('should create negative PointAmount', () => {
      const result = PointAmount.createNegative(-500)
      expect(result.isOk()).toBe(true)
      expect(result.getValue().value).toBe(-500)
    })

    it('should reject zero', () => {
      const result = PointAmount.createNegative(0)
      expect(result.isErr()).toBe(true)
    })

    it('should reject positive value', () => {
      const result = PointAmount.createNegative(100)
      expect(result.isErr()).toBe(true)
    })
  })

  describe('operations', () => {
    it('should add two amounts', () => {
      const a = PointAmount.fromTrustedSource(1000)
      const b = PointAmount.fromTrustedSource(500)
      const result = a.add(b)
      expect(result.value).toBe(1500)
    })

    it('should subtract two amounts', () => {
      const a = PointAmount.fromTrustedSource(1000)
      const b = PointAmount.fromTrustedSource(300)
      const result = a.subtract(b)
      expect(result.value).toBe(700)
    })

    it('should negate amount', () => {
      const amount = PointAmount.fromTrustedSource(1000)
      const negated = amount.negate()
      expect(negated.value).toBe(-1000)
    })

    it('should return absolute value', () => {
      const negative = PointAmount.fromTrustedSource(-500)
      expect(negative.absoluteValue).toBe(500)
    })
  })

  describe('comparisons', () => {
    it('should compare greater than', () => {
      const a = PointAmount.fromTrustedSource(1000)
      const b = PointAmount.fromTrustedSource(500)
      expect(a.isGreaterThan(b)).toBe(true)
      expect(b.isGreaterThan(a)).toBe(false)
    })

    it('should compare greater than or equal', () => {
      const a = PointAmount.fromTrustedSource(1000)
      const b = PointAmount.fromTrustedSource(1000)
      expect(a.isGreaterThanOrEqual(b)).toBe(true)
    })

    it('should compare less than', () => {
      const a = PointAmount.fromTrustedSource(500)
      const b = PointAmount.fromTrustedSource(1000)
      expect(a.isLessThan(b)).toBe(true)
    })

    it('should check equality', () => {
      const a = PointAmount.fromTrustedSource(1000)
      const b = PointAmount.fromTrustedSource(1000)
      const c = PointAmount.fromTrustedSource(500)
      expect(a.equals(b)).toBe(true)
      expect(a.equals(c)).toBe(false)
    })
  })

  describe('state checks', () => {
    it('should check positive', () => {
      const positive = PointAmount.fromTrustedSource(100)
      expect(positive.isPositive()).toBe(true)
      expect(positive.isNegative()).toBe(false)
      expect(positive.isZero()).toBe(false)
    })

    it('should check negative', () => {
      const negative = PointAmount.fromTrustedSource(-100)
      expect(negative.isNegative()).toBe(true)
      expect(negative.isPositive()).toBe(false)
    })

    it('should check zero', () => {
      const zero = PointAmount.fromTrustedSource(0)
      expect(zero.isZero()).toBe(true)
      expect(zero.isPositive()).toBe(false)
      expect(zero.isNegative()).toBe(false)
    })
  })

  describe('formatting', () => {
    it('should format positive amount', () => {
      const amount = PointAmount.fromTrustedSource(1000)
      expect(amount.format()).toBe('+1,000P')
    })

    it('should format negative amount', () => {
      const amount = PointAmount.fromTrustedSource(-500)
      expect(amount.format()).toBe('-500P')
    })

    it('should convert to string', () => {
      const amount = PointAmount.fromTrustedSource(1000)
      expect(amount.toString()).toBe('1000P')
    })
  })
})
