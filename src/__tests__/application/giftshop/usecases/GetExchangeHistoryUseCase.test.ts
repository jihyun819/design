/**
 * GetExchangeHistoryUseCase 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import {
  GetExchangeHistoryUseCase,
  GetExchangeHistoryInput,
} from '@/application/giftshop/usecases/GetExchangeHistoryUseCase'
import { IGiftExchangeRepository } from '@/application/giftshop/ports/IGiftExchangeRepository'
import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors'
import { GiftExchange, PointCost, GoodsCode } from '@/domain/giftshop'
import { UserId, PhoneNumber } from '@/domain/value-objects'

type MockRepository = jest.Mocked<IGiftExchangeRepository>

describe('GetExchangeHistoryUseCase', () => {
  let useCase: GetExchangeHistoryUseCase
  let mockRepository: MockRepository

  // 테스트용 GiftExchange 생성 헬퍼
  const createTestExchange = (overrides: Partial<{ goodsName: string; pointCost: number; status: string }> = {}) => {
    const userId = UserId.fromTrustedSource('123e4567-e89b-12d3-a456-426614174000')
    const goodsCode = GoodsCode.create('G00001234567').getValue()
    const pointCost = PointCost.create(overrides.pointCost ?? 5000).getValue()
    const phoneNumber = PhoneNumber.create('01012345678').getValue()

    return GiftExchange.create({
      userId,
      goodsCode,
      goodsName: overrides.goodsName ?? '스타벅스 아메리카노',
      pointCost,
      phoneNumber,
    }).getValue()
  }

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      countByUserId: jest.fn(),
    }

    useCase = new GetExchangeHistoryUseCase(mockRepository)
  })

  describe('execute', () => {
    const validInput: GetExchangeHistoryInput = {
      userId: '123e4567-e89b-12d3-a456-426614174000',
      limit: 10,
      offset: 0,
    }

    it('should return empty list when no exchanges', async () => {
      // Arrange
      mockRepository.findByUserId.mockResolvedValue(Result.ok([]))
      mockRepository.countByUserId.mockResolvedValue(Result.ok(0))

      // Act
      const result = await useCase.execute(validInput)

      // Assert
      expect(result.isOk()).toBe(true)
      const output = result.getValue()
      expect(output.exchanges).toEqual([])
      expect(output.total).toBe(0)
    })

    it('should return exchange history with pagination', async () => {
      // Arrange
      const exchange1 = createTestExchange({ goodsName: 'Item 1', pointCost: 5000 })
      const exchange2 = createTestExchange({ goodsName: 'Item 2', pointCost: 10000 })
      mockRepository.findByUserId.mockResolvedValue(Result.ok([exchange1, exchange2]))
      mockRepository.countByUserId.mockResolvedValue(Result.ok(5))

      // Act
      const result = await useCase.execute(validInput)

      // Assert
      expect(result.isOk()).toBe(true)
      const output = result.getValue()
      expect(output.exchanges).toHaveLength(2)
      expect(output.total).toBe(5)
      expect(output.hasMore).toBe(true) // 5 > 2
    })

    it('should pass pagination options to repository', async () => {
      // Arrange
      mockRepository.findByUserId.mockResolvedValue(Result.ok([]))
      mockRepository.countByUserId.mockResolvedValue(Result.ok(0))

      const inputWithPagination: GetExchangeHistoryInput = {
        userId: validInput.userId,
        limit: 20,
        offset: 10,
      }

      // Act
      await useCase.execute(inputWithPagination)

      // Assert
      expect(mockRepository.findByUserId).toHaveBeenCalledWith(
        expect.anything(),
        { limit: 20, offset: 10 }
      )
    })

    it('should return exchange details in DTO format', async () => {
      // Arrange
      const exchange = createTestExchange({ goodsName: 'Test Item', pointCost: 7500 })
      mockRepository.findByUserId.mockResolvedValue(Result.ok([exchange]))
      mockRepository.countByUserId.mockResolvedValue(Result.ok(1))

      // Act
      const result = await useCase.execute(validInput)

      // Assert
      expect(result.isOk()).toBe(true)
      const output = result.getValue()
      const dto = output.exchanges[0]

      expect(dto.id).toBe(exchange.id.value)
      expect(dto.goodsCode).toBe('G00001234567')
      expect(dto.goodsName).toBe('Test Item')
      expect(dto.pointCost).toBe(7500)
      expect(dto.phoneNumber).toBe('01012345678')
      expect(dto.status).toBe('pending')
    })

    it('should use default pagination when not provided', async () => {
      // Arrange
      mockRepository.findByUserId.mockResolvedValue(Result.ok([]))
      mockRepository.countByUserId.mockResolvedValue(Result.ok(0))

      const inputWithoutPagination: GetExchangeHistoryInput = {
        userId: validInput.userId,
      }

      // Act
      await useCase.execute(inputWithoutPagination)

      // Assert
      expect(mockRepository.findByUserId).toHaveBeenCalledWith(
        expect.anything(),
        { limit: 10, offset: 0 } // 기본값
      )
    })

    it('should return error when repository fails', async () => {
      // Arrange
      mockRepository.findByUserId.mockResolvedValue(
        Result.err(InfrastructureError.databaseError('DB Error'))
      )

      // Act
      const result = await useCase.execute(validInput)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(InfrastructureError)
    })
  })
})
