/**
 * ExchangeGiftconUseCase 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { ExchangeGiftconUseCase, ExchangeGiftconInput } from '@/application/giftshop/usecases/ExchangeGiftconUseCase'
import { IGiftExchangeRepository } from '@/application/giftshop/ports/IGiftExchangeRepository'
import { IGiftishowGateway, SendGifticonResponse } from '@/application/giftshop/ports/IGiftishowGateway'
import { IPointServicePort, DeductPointsResponse } from '@/application/giftshop/ports/IPointServicePort'
import { ISecurityServicePort, SecurityCheckResponse } from '@/application/giftshop/ports/ISecurityServicePort'
import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors'
import { GiftExchange, InsufficientPointsError, SecurityBlockedError, GiftishowApiError } from '@/domain/giftshop'
import { UserId, PhoneNumber } from '@/domain/value-objects'
import { PointCost, GoodsCode } from '@/domain/giftshop/value-objects'

// Mock types
type MockRepository = jest.Mocked<IGiftExchangeRepository>
type MockGateway = jest.Mocked<IGiftishowGateway>
type MockPointService = jest.Mocked<IPointServicePort>
type MockSecurityService = jest.Mocked<ISecurityServicePort>

describe('ExchangeGiftconUseCase', () => {
  let useCase: ExchangeGiftconUseCase
  let mockRepository: MockRepository
  let mockGateway: MockGateway
  let mockPointService: MockPointService
  let mockSecurityService: MockSecurityService

  // 유효한 입력 데이터 (userId는 UUID 형식이어야 함)
  const validInput: ExchangeGiftconInput = {
    userId: '123e4567-e89b-12d3-a456-426614174000',
    goodsCode: 'G00001234567',
    goodsName: '스타벅스 아메리카노',
    pointCost: 5000,
    phoneNumber: '01012345678',
  }

  beforeEach(() => {
    // Mock 생성
    mockRepository = {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      countByUserId: jest.fn(),
    }

    mockGateway = {
      sendGifticon: jest.fn(),
      getCouponDetail: jest.fn(),
      resendGifticon: jest.fn(),
    }

    mockPointService = {
      getBalance: jest.fn(),
      deduct: jest.fn(),
      refund: jest.fn(),
    }

    mockSecurityService = {
      checkExchange: jest.fn(),
      logSecurityEvent: jest.fn(),
    }

    useCase = new ExchangeGiftconUseCase(
      mockRepository,
      mockGateway,
      mockPointService,
      mockSecurityService
    )
  })

  describe('execute', () => {
    describe('성공 케이스', () => {
      beforeEach(() => {
        // 기본 성공 응답 설정
        mockSecurityService.checkExchange.mockResolvedValue(
          Result.ok({ allowed: true })
        )

        mockPointService.deduct.mockResolvedValue(
          Result.ok({ transactionId: 'tx-123', newBalance: 15000 })
        )

        mockGateway.sendGifticon.mockResolvedValue(
          Result.ok({
            success: true,
            trId: 'tr-123',
            orderNo: 'ORD-123',
            pinNo: 'PIN-456',
          })
        )

        mockRepository.save.mockResolvedValue(Result.ok(undefined))
        mockRepository.update.mockResolvedValue(Result.ok(undefined))
      })

      it('should successfully exchange gifticon', async () => {
        // Act
        const result = await useCase.execute(validInput)

        // Assert
        expect(result.isOk()).toBe(true)
        const output = result.getValue()
        expect(output.exchangeId).toBeDefined()
        expect(output.status).toBe('completed')
        expect(output.giftishowResponse).toBeDefined()
      })

      it('should call security check first', async () => {
        // Act
        await useCase.execute(validInput)

        // Assert
        expect(mockSecurityService.checkExchange).toHaveBeenCalledWith({
          userId: validInput.userId,
          phoneNumber: validInput.phoneNumber,
          amount: validInput.pointCost,
          goodsCode: validInput.goodsCode,
        })
      })

      it('should deduct points after security check', async () => {
        // Act
        await useCase.execute(validInput)

        // Assert
        expect(mockPointService.deduct).toHaveBeenCalledWith({
          userId: validInput.userId,
          amount: validInput.pointCost,
          reason: expect.stringContaining('기프티콘'),
          referenceId: expect.any(String),
        })
      })

      it('should call giftishow API after point deduction', async () => {
        // Act
        await useCase.execute(validInput)

        // Assert
        expect(mockGateway.sendGifticon).toHaveBeenCalledWith({
          goodsCode: validInput.goodsCode,
          phoneNumber: validInput.phoneNumber,
          orderNo: expect.any(String),
        })
      })

      it('should save exchange to repository', async () => {
        // Act
        await useCase.execute(validInput)

        // Assert
        expect(mockRepository.save).toHaveBeenCalled()
        expect(mockRepository.update).toHaveBeenCalled()
      })
    })

    describe('보안 검증 실패', () => {
      it('should fail when security check is blocked', async () => {
        // Arrange
        mockSecurityService.checkExchange.mockResolvedValue(
          Result.ok({ allowed: false, reason: 'Daily limit exceeded' })
        )

        // Act
        const result = await useCase.execute(validInput)

        // Assert
        expect(result.isErr()).toBe(true)
        expect(result.getError()).toBeInstanceOf(SecurityBlockedError)
        expect(mockPointService.deduct).not.toHaveBeenCalled()
      })
    })

    describe('포인트 부족', () => {
      it('should fail when points are insufficient', async () => {
        // Arrange
        mockSecurityService.checkExchange.mockResolvedValue(
          Result.ok({ allowed: true })
        )
        mockRepository.save.mockResolvedValue(Result.ok(undefined))
        mockPointService.deduct.mockResolvedValue(
          Result.err(new InsufficientPointsError(3000, 5000))
        )

        // Act
        const result = await useCase.execute(validInput)

        // Assert
        expect(result.isErr()).toBe(true)
        expect(result.getError()).toBeInstanceOf(InsufficientPointsError)
        expect(mockGateway.sendGifticon).not.toHaveBeenCalled()
      })
    })

    describe('기프티쇼 API 실패 시 포인트 환불', () => {
      it('should refund points when giftishow API fails', async () => {
        // Arrange
        mockSecurityService.checkExchange.mockResolvedValue(
          Result.ok({ allowed: true })
        )
        mockPointService.deduct.mockResolvedValue(
          Result.ok({ transactionId: 'tx-123', newBalance: 15000 })
        )
        mockGateway.sendGifticon.mockResolvedValue(
          Result.err(new GiftishowApiError('API Error', 'E001'))
        )
        mockPointService.refund.mockResolvedValue(
          Result.ok({ transactionId: 'tx-refund', newBalance: 20000 })
        )
        mockRepository.save.mockResolvedValue(Result.ok(undefined))
        mockRepository.update.mockResolvedValue(Result.ok(undefined))

        // Act
        const result = await useCase.execute(validInput)

        // Assert
        expect(result.isErr()).toBe(true)
        expect(result.getError()).toBeInstanceOf(GiftishowApiError)
        expect(mockPointService.refund).toHaveBeenCalledWith({
          userId: validInput.userId,
          amount: validInput.pointCost,
          originalTransactionId: 'tx-123',
          reason: expect.stringContaining('실패'),
        })
      })

      it('should update exchange status to failed', async () => {
        // Arrange
        mockSecurityService.checkExchange.mockResolvedValue(
          Result.ok({ allowed: true })
        )
        mockPointService.deduct.mockResolvedValue(
          Result.ok({ transactionId: 'tx-123', newBalance: 15000 })
        )
        mockGateway.sendGifticon.mockResolvedValue(
          Result.err(new GiftishowApiError('API Error'))
        )
        mockPointService.refund.mockResolvedValue(
          Result.ok({ transactionId: 'tx-refund', newBalance: 20000 })
        )
        mockRepository.save.mockResolvedValue(Result.ok(undefined))
        mockRepository.update.mockResolvedValue(Result.ok(undefined))

        // Act
        await useCase.execute(validInput)

        // Assert
        const updateCall = mockRepository.update.mock.calls[0][0] as GiftExchange
        expect(updateCall.status.isFailed()).toBe(true)
      })
    })

    describe('입력 검증', () => {
      it('should fail for empty goodsName', async () => {
        // Arrange
        const invalidInput = { ...validInput, goodsName: '' }

        // Act
        const result = await useCase.execute(invalidInput)

        // Assert
        expect(result.isErr()).toBe(true)
      })

      it('should fail for invalid phoneNumber', async () => {
        // Arrange
        const invalidInput = { ...validInput, phoneNumber: '123' }

        // Act
        const result = await useCase.execute(invalidInput)

        // Assert
        expect(result.isErr()).toBe(true)
      })

      it('should fail for zero pointCost', async () => {
        // Arrange
        const invalidInput = { ...validInput, pointCost: 0 }

        // Act
        const result = await useCase.execute(invalidInput)

        // Assert
        expect(result.isErr()).toBe(true)
      })
    })
  })
})
