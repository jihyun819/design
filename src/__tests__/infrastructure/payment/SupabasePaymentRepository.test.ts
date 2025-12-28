/**
 * SupabasePaymentRepository 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { SupabasePaymentRepository } from '@/infrastructure/payment/SupabasePaymentRepository'
import { Payment, PaymentId, OrderId, PaymentNotFoundError } from '@/domain/payment'
import { UserId, Money } from '@/domain/value-objects'
import { InfrastructureError } from '@/domain/errors'
import { SupabaseClient } from '@supabase/supabase-js'

// Mock Supabase client
const mockSupabase = {
  from: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  insert: jest.fn().mockReturnThis(),
  update: jest.fn().mockReturnThis(),
  eq: jest.fn().mockReturnThis(),
  single: jest.fn(),
  maybeSingle: jest.fn(),
} as unknown as jest.Mocked<SupabaseClient>

describe('SupabasePaymentRepository', () => {
  let repository: SupabasePaymentRepository

  // Test fixtures
  const validUserId = UserId.fromTrustedSource('123e4567-e89b-12d3-a456-426614174000')
  const validPaymentId = PaymentId.fromTrustedSource('550e8400-e29b-41d4-a716-446655440000')
  const validOrderId = OrderId.fromTrustedSource('ORDER_1703391234567_abc123')
  const validAmount = Money.create(15000).getValue()
  const categoryId = 'category-001'

  const createMockPaymentRow = () => ({
    id: validPaymentId.value,
    user_id: validUserId.value,
    order_id: validOrderId.value,
    amount: validAmount.amount,
    status: 'pending',
    category_id: categoryId,
    payment_key: null,
    toss_response: null,
    approved_at: null,
    created_at: new Date().toISOString(),
  })

  beforeEach(() => {
    jest.clearAllMocks()
    repository = new SupabasePaymentRepository(mockSupabase)
  })

  describe('findById', () => {
    it('should return Payment when found', async () => {
      // Arrange
      const mockRow = createMockPaymentRow()
      ;(mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: mockRow, error: null }),
          }),
        }),
      })

      // Act
      const result = await repository.findById(validPaymentId)

      // Assert
      expect(result.isOk()).toBe(true)
      const payment = result.getValue()
      expect(payment.id.equals(validPaymentId)).toBe(true)
    })

    it('should return PaymentNotFoundError when not found', async () => {
      // Arrange
      ;(mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: null, error: { code: 'PGRST116' } }),
          }),
        }),
      })

      // Act
      const result = await repository.findById(validPaymentId)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentNotFoundError)
    })

    it('should return InfrastructureError on database error', async () => {
      // Arrange
      ;(mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: null, error: { message: 'DB Error' } }),
          }),
        }),
      })

      // Act
      const result = await repository.findById(validPaymentId)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(InfrastructureError)
    })
  })

  describe('findByOrderId', () => {
    it('should return Payment when found', async () => {
      // Arrange
      const mockRow = createMockPaymentRow()
      ;(mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: mockRow, error: null }),
          }),
        }),
      })

      // Act
      const result = await repository.findByOrderId(validOrderId)

      // Assert
      expect(result.isOk()).toBe(true)
    })
  })

  describe('findByUserIdAndOrderId', () => {
    it('should return Payment when found', async () => {
      // Arrange
      const mockRow = createMockPaymentRow()
      ;(mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({ data: mockRow, error: null }),
            }),
          }),
        }),
      })

      // Act
      const result = await repository.findByUserIdAndOrderId(validUserId, validOrderId)

      // Assert
      expect(result.isOk()).toBe(true)
    })
  })

  describe('save', () => {
    it('should save new payment', async () => {
      // Arrange
      const payment = Payment.create({
        id: validPaymentId,
        userId: validUserId,
        orderId: validOrderId,
        amount: validAmount,
        categoryId,
      }).getValue()

      ;(mockSupabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockResolvedValue({ error: null }),
      })

      // Act
      const result = await repository.save(payment)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(mockSupabase.from).toHaveBeenCalledWith('payments')
    })

    it('should return InfrastructureError on save failure', async () => {
      // Arrange
      const payment = Payment.create({
        id: validPaymentId,
        userId: validUserId,
        orderId: validOrderId,
        amount: validAmount,
        categoryId,
      }).getValue()

      ;(mockSupabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockResolvedValue({ error: { message: 'Insert failed' } }),
      })

      // Act
      const result = await repository.save(payment)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(InfrastructureError)
    })
  })

  describe('update', () => {
    it('should update existing payment', async () => {
      // Arrange
      const payment = Payment.create({
        id: validPaymentId,
        userId: validUserId,
        orderId: validOrderId,
        amount: validAmount,
        categoryId,
      }).getValue()

      ;(mockSupabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({ error: null }),
        }),
      })

      // Act
      const result = await repository.update(payment)

      // Assert
      expect(result.isOk()).toBe(true)
    })
  })

  describe('existsByOrderId', () => {
    it('should return true when payment exists', async () => {
      // Arrange
      ;(mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({ data: { id: 'some-id' }, error: null }),
          }),
        }),
      })

      // Act
      const result = await repository.existsByOrderId(validOrderId)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue()).toBe(true)
    })

    it('should return false when payment does not exist', async () => {
      // Arrange
      ;(mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
      })

      // Act
      const result = await repository.existsByOrderId(validOrderId)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue()).toBe(false)
    })
  })
})
