/**
 * SupabaseGiftExchangeRepository 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { SupabaseGiftExchangeRepository } from '@/infrastructure/giftshop/SupabaseGiftExchangeRepository'
import { SupabaseClient } from '@supabase/supabase-js'
import {
  GiftExchange,
  ExchangeId,
  PointCost,
  GoodsCode,
  ExchangeNotFoundError,
} from '@/domain/giftshop'
import { UserId, PhoneNumber } from '@/domain/value-objects'
import { InfrastructureError } from '@/domain/errors'

// Mock Supabase Client
const createMockSupabase = () => {
  const mockSingle = jest.fn()
  const mockEq = jest.fn().mockReturnThis()
  const mockSelect = jest.fn().mockReturnThis()
  const mockInsert = jest.fn().mockReturnThis()
  const mockUpdate = jest.fn().mockReturnThis()
  const mockFrom = jest.fn().mockReturnThis()
  const mockOrder = jest.fn().mockReturnThis()
  const mockRange = jest.fn().mockReturnThis()
  const mockMaybeSingle = jest.fn()

  const chain = {
    select: mockSelect,
    insert: mockInsert,
    update: mockUpdate,
    eq: mockEq,
    single: mockSingle,
    maybeSingle: mockMaybeSingle,
    order: mockOrder,
    range: mockRange,
  }

  mockSelect.mockReturnValue(chain)
  mockInsert.mockReturnValue(chain)
  mockUpdate.mockReturnValue(chain)
  mockEq.mockReturnValue(chain)
  mockOrder.mockReturnValue(chain)
  mockRange.mockReturnValue(chain)

  return {
    from: mockFrom.mockReturnValue(chain),
    _mock: {
      from: mockFrom,
      select: mockSelect,
      insert: mockInsert,
      update: mockUpdate,
      eq: mockEq,
      single: mockSingle,
      maybeSingle: mockMaybeSingle,
      order: mockOrder,
      range: mockRange,
    },
  } as unknown as SupabaseClient & { _mock: Record<string, jest.Mock> }
}

describe('SupabaseGiftExchangeRepository', () => {
  let repository: SupabaseGiftExchangeRepository
  let mockSupabase: SupabaseClient & { _mock: Record<string, jest.Mock> }

  // 테스트 데이터
  const testUUID = '123e4567-e89b-12d3-a456-426614174000'
  const testDbRow = {
    id: testUUID,
    user_id: testUUID,
    point_transaction_id: 'tx-123',
    goods_code: 'G00001234567',
    goods_name: 'Test Gifticon',
    point_cost: 5000,
    phone_number: '01012345678',
    status: 'pending',
    giftishow_response: null,
    error_message: null,
    completed_at: null,
    created_at: '2024-01-01T00:00:00.000Z',
  }

  beforeEach(() => {
    mockSupabase = createMockSupabase()
    repository = new SupabaseGiftExchangeRepository(mockSupabase)
  })

  describe('findById', () => {
    it('should return GiftExchange when found', async () => {
      // Arrange
      mockSupabase._mock.single.mockResolvedValue({ data: testDbRow, error: null })
      const exchangeId = ExchangeId.fromTrustedSource(testUUID)

      // Act
      const result = await repository.findById(exchangeId)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().id.value).toBe(testUUID)
    })

    it('should return ExchangeNotFoundError when not found', async () => {
      // Arrange
      mockSupabase._mock.single.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116', message: 'Not found' },
      })
      const exchangeId = ExchangeId.fromTrustedSource(testUUID)

      // Act
      const result = await repository.findById(exchangeId)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ExchangeNotFoundError)
    })

    it('should return InfrastructureError on database error', async () => {
      // Arrange
      mockSupabase._mock.single.mockResolvedValue({
        data: null,
        error: { code: 'UNKNOWN', message: 'DB Error' },
      })
      const exchangeId = ExchangeId.fromTrustedSource(testUUID)

      // Act
      const result = await repository.findById(exchangeId)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(InfrastructureError)
    })
  })

  describe('findByUserId', () => {
    it('should return list of GiftExchanges', async () => {
      // Arrange
      mockSupabase._mock.range.mockResolvedValue({
        data: [testDbRow],
        error: null,
      })
      const userId = UserId.fromTrustedSource(testUUID)

      // Act
      const result = await repository.findByUserId(userId, { limit: 10, offset: 0 })

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue()).toHaveLength(1)
    })

    it('should return empty list when no exchanges', async () => {
      // Arrange
      mockSupabase._mock.range.mockResolvedValue({ data: [], error: null })
      const userId = UserId.fromTrustedSource(testUUID)

      // Act
      const result = await repository.findByUserId(userId)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue()).toHaveLength(0)
    })

    it('should apply pagination options', async () => {
      // Arrange
      mockSupabase._mock.range.mockResolvedValue({ data: [], error: null })
      const userId = UserId.fromTrustedSource(testUUID)

      // Act
      await repository.findByUserId(userId, { limit: 20, offset: 10 })

      // Assert
      expect(mockSupabase._mock.range).toHaveBeenCalledWith(10, 29) // offset to offset+limit-1
    })
  })

  describe('save', () => {
    it('should save GiftExchange successfully', async () => {
      // Arrange
      mockSupabase._mock.insert.mockReturnValue({
        select: jest.fn().mockResolvedValue({ data: null, error: null }),
      })

      const exchange = GiftExchange.create({
        userId: UserId.fromTrustedSource(testUUID),
        goodsCode: GoodsCode.create('G00001234567').getValue(),
        goodsName: 'Test',
        pointCost: PointCost.create(5000).getValue(),
        phoneNumber: PhoneNumber.create('01012345678').getValue(),
      }).getValue()

      // Act
      const result = await repository.save(exchange)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(mockSupabase._mock.from).toHaveBeenCalledWith('gifti_exchanges')
    })
  })

  describe('update', () => {
    it('should update GiftExchange successfully', async () => {
      // Arrange
      mockSupabase._mock.eq.mockResolvedValue({ data: null, error: null })

      const exchange = GiftExchange.create({
        userId: UserId.fromTrustedSource(testUUID),
        goodsCode: GoodsCode.create('G00001234567').getValue(),
        goodsName: 'Test',
        pointCost: PointCost.create(5000).getValue(),
        phoneNumber: PhoneNumber.create('01012345678').getValue(),
      }).getValue()

      // Act
      const result = await repository.update(exchange)

      // Assert
      expect(result.isOk()).toBe(true)
    })
  })

  describe('countByUserId', () => {
    it('should return count of exchanges', async () => {
      // Arrange - countByUserId uses select with { count: 'exact', head: true }
      // which returns count property directly on the response
      mockSupabase._mock.eq.mockResolvedValue({
        count: 5,
        error: null,
      })
      const userId = UserId.fromTrustedSource(testUUID)

      // Act
      const result = await repository.countByUserId(userId)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue()).toBe(5)
    })
  })
})
