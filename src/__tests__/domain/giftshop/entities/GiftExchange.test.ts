/**
 * GiftExchange Entity 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { GiftExchange, CreateGiftExchangeProps, GiftExchangeRow } from '@/domain/giftshop/entities/GiftExchange'
import { ExchangeId, ExchangeStatus, ExchangeStatusValue, PointCost, GoodsCode } from '@/domain/giftshop/value-objects'
import { UserId, PhoneNumber } from '@/domain/value-objects'
import { BusinessRuleError, ValidationError } from '@/domain/errors'

describe('GiftExchange Entity', () => {
  // 테스트용 유효한 데이터
  const validUUID = '123e4567-e89b-12d3-a456-426614174000'
  const validUserId = UserId.fromTrustedSource(validUUID)
  const validPointCost = PointCost.create(1000).getValue()
  const validGoodsCode = GoodsCode.create('G00001234567').getValue()
  const validPhoneNumber = PhoneNumber.create('01012345678').getValue()
  const validGoodsName = 'Test Gifticon'

  describe('GiftExchange.create', () => {
    it('should create GiftExchange with valid props', () => {
      // Arrange
      const props: CreateGiftExchangeProps = {
        userId: validUserId,
        goodsCode: validGoodsCode,
        goodsName: validGoodsName,
        pointCost: validPointCost,
        phoneNumber: validPhoneNumber,
      }

      // Act
      const result = GiftExchange.create(props)

      // Assert
      expect(result.isOk()).toBe(true)
      const exchange = result.getValue()
      expect(exchange.userId.equals(validUserId)).toBe(true)
      expect(exchange.goodsCode.equals(validGoodsCode)).toBe(true)
      expect(exchange.goodsName).toBe(validGoodsName)
      expect(exchange.pointCost.equals(validPointCost)).toBe(true)
      expect(exchange.phoneNumber.equals(validPhoneNumber)).toBe(true)
      expect(exchange.status.isPending()).toBe(true)
    })

    it('should generate ExchangeId automatically', () => {
      // Arrange
      const props: CreateGiftExchangeProps = {
        userId: validUserId,
        goodsCode: validGoodsCode,
        goodsName: validGoodsName,
        pointCost: validPointCost,
        phoneNumber: validPhoneNumber,
      }

      // Act
      const result = GiftExchange.create(props)

      // Assert
      expect(result.isOk()).toBe(true)
      const exchange = result.getValue()
      expect(exchange.id).toBeDefined()
      expect(exchange.id.value).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
      )
    })

    it('should use provided ExchangeId when given', () => {
      // Arrange
      const customId = ExchangeId.generate()
      const props: CreateGiftExchangeProps = {
        id: customId,
        userId: validUserId,
        goodsCode: validGoodsCode,
        goodsName: validGoodsName,
        pointCost: validPointCost,
        phoneNumber: validPhoneNumber,
      }

      // Act
      const result = GiftExchange.create(props)

      // Assert
      expect(result.isOk()).toBe(true)
      expect(result.getValue().id.equals(customId)).toBe(true)
    })

    it('should fail for empty goodsName', () => {
      // Arrange
      const props: CreateGiftExchangeProps = {
        userId: validUserId,
        goodsCode: validGoodsCode,
        goodsName: '',
        pointCost: validPointCost,
        phoneNumber: validPhoneNumber,
      }

      // Act
      const result = GiftExchange.create(props)

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
    })

    it('should fail for whitespace-only goodsName', () => {
      // Arrange
      const props: CreateGiftExchangeProps = {
        userId: validUserId,
        goodsCode: validGoodsCode,
        goodsName: '   ',
        pointCost: validPointCost,
        phoneNumber: validPhoneNumber,
      }

      // Act
      const result = GiftExchange.create(props)

      // Assert
      expect(result.isErr()).toBe(true)
    })

    it('should create GiftExchange with optional goodsImgB and goodsComName', () => {
      // Arrange
      const props: CreateGiftExchangeProps = {
        userId: validUserId,
        goodsCode: validGoodsCode,
        goodsName: validGoodsName,
        pointCost: validPointCost,
        phoneNumber: validPhoneNumber,
        goodsImgB: 'https://example.com/image.jpg',
        goodsComName: 'Starbucks',
      }

      // Act
      const result = GiftExchange.create(props)

      // Assert
      expect(result.isOk()).toBe(true)
      const exchange = result.getValue()
      expect(exchange.goodsImgB).toBe('https://example.com/image.jpg')
      expect(exchange.goodsComName).toBe('Starbucks')
    })

    it('should have null for goodsImgB and goodsComName when not provided', () => {
      // Arrange
      const props: CreateGiftExchangeProps = {
        userId: validUserId,
        goodsCode: validGoodsCode,
        goodsName: validGoodsName,
        pointCost: validPointCost,
        phoneNumber: validPhoneNumber,
      }

      // Act
      const result = GiftExchange.create(props)

      // Assert
      expect(result.isOk()).toBe(true)
      const exchange = result.getValue()
      expect(exchange.goodsImgB).toBeNull()
      expect(exchange.goodsComName).toBeNull()
    })
  })

  describe('GiftExchange.fromPersistence', () => {
    it('should restore GiftExchange from database row', () => {
      // Arrange
      const row: GiftExchangeRow = {
        id: validUUID,
        user_id: validUUID,
        point_transaction_id: 'tx-123',
        goods_code: 'G00001234567',
        goods_name: 'Test Gifticon',
        point_cost: 1000,
        phone_number: '01012345678',
        status: 'pending',
        giftishow_response: null,
        error_message: null,
        completed_at: null,
        created_at: '2024-01-01T00:00:00.000Z',
        goods_img_b: null,
        goods_com_name: null,
      }

      // Act
      const exchange = GiftExchange.fromPersistence(row)

      // Assert
      expect(exchange.id.value).toBe(validUUID)
      expect(exchange.userId.value).toBe(validUUID)
      expect(exchange.pointTransactionId).toBe('tx-123')
      expect(exchange.goodsCode.value).toBe('G00001234567')
      expect(exchange.goodsName).toBe('Test Gifticon')
      expect(exchange.pointCost.value).toBe(1000)
      expect(exchange.phoneNumber.value).toBe('01012345678')
      expect(exchange.status.isPending()).toBe(true)
    })

    it('should restore GiftExchange with all statuses', () => {
      const statuses = ['pending', 'processing', 'completed', 'failed']

      for (const status of statuses) {
        const row: GiftExchangeRow = {
          id: validUUID,
          user_id: validUUID,
          point_transaction_id: null,
          goods_code: 'G00001234567',
          goods_name: 'Test',
          point_cost: 1000,
          phone_number: '01012345678',
          status,
          giftishow_response: null,
          error_message: null,
          completed_at: null,
          created_at: '2024-01-01T00:00:00.000Z',
          goods_img_b: null,
          goods_com_name: null,
        }

        const exchange = GiftExchange.fromPersistence(row)
        expect(exchange.status.value).toBe(status)
      }
    })

    it('should throw for invalid status in DB', () => {
      const row: GiftExchangeRow = {
        id: validUUID,
        user_id: validUUID,
        point_transaction_id: null,
        goods_code: 'G00001234567',
        goods_name: 'Test',
        point_cost: 1000,
        phone_number: '01012345678',
        status: 'invalid_status',
        giftishow_response: null,
        error_message: null,
        completed_at: null,
        created_at: '2024-01-01T00:00:00.000Z',
        goods_img_b: null,
        goods_com_name: null,
      }

      expect(() => GiftExchange.fromPersistence(row)).toThrow()
    })

    it('should restore goodsImgB and goodsComName from database row', () => {
      // Arrange
      const row: GiftExchangeRow = {
        id: validUUID,
        user_id: validUUID,
        point_transaction_id: null,
        goods_code: 'G00001234567',
        goods_name: 'Starbucks Americano',
        point_cost: 4500,
        phone_number: '01012345678',
        status: 'completed',
        giftishow_response: null,
        error_message: null,
        completed_at: null,
        created_at: '2024-01-01T00:00:00.000Z',
        goods_img_b: 'https://example.com/starbucks.jpg',
        goods_com_name: 'Starbucks',
      }

      // Act
      const exchange = GiftExchange.fromPersistence(row)

      // Assert
      expect(exchange.goodsImgB).toBe('https://example.com/starbucks.jpg')
      expect(exchange.goodsComName).toBe('Starbucks')
    })
  })

  describe('GiftExchange.toPersistence', () => {
    it('should convert to database row', () => {
      // Arrange
      const props: CreateGiftExchangeProps = {
        userId: validUserId,
        goodsCode: validGoodsCode,
        goodsName: validGoodsName,
        pointCost: validPointCost,
        phoneNumber: validPhoneNumber,
      }
      const exchange = GiftExchange.create(props).getValue()

      // Act
      const row = exchange.toPersistence()

      // Assert
      expect(row.id).toBe(exchange.id.value)
      expect(row.user_id).toBe(validUserId.value)
      expect(row.goods_code).toBe(validGoodsCode.value)
      expect(row.goods_name).toBe(validGoodsName)
      expect(row.point_cost).toBe(validPointCost.value)
      expect(row.phone_number).toBe(validPhoneNumber.value)
      expect(row.status).toBe('pending')
    })

    it('should include goodsImgB and goodsComName in database row', () => {
      // Arrange
      const props: CreateGiftExchangeProps = {
        userId: validUserId,
        goodsCode: validGoodsCode,
        goodsName: validGoodsName,
        pointCost: validPointCost,
        phoneNumber: validPhoneNumber,
        goodsImgB: 'https://example.com/product.jpg',
        goodsComName: 'CU',
      }
      const exchange = GiftExchange.create(props).getValue()

      // Act
      const row = exchange.toPersistence()

      // Assert
      expect(row.goods_img_b).toBe('https://example.com/product.jpg')
      expect(row.goods_com_name).toBe('CU')
    })

    it('should have null for goodsImgB and goodsComName when not provided', () => {
      // Arrange
      const props: CreateGiftExchangeProps = {
        userId: validUserId,
        goodsCode: validGoodsCode,
        goodsName: validGoodsName,
        pointCost: validPointCost,
        phoneNumber: validPhoneNumber,
      }
      const exchange = GiftExchange.create(props).getValue()

      // Act
      const row = exchange.toPersistence()

      // Assert
      expect(row.goods_img_b).toBeNull()
      expect(row.goods_com_name).toBeNull()
    })
  })

  describe('GiftExchange state transitions', () => {
    describe('startProcessing', () => {
      it('should transition from PENDING to PROCESSING', () => {
        // Arrange
        const exchange = GiftExchange.create({
          userId: validUserId,
          goodsCode: validGoodsCode,
          goodsName: validGoodsName,
          pointCost: validPointCost,
          phoneNumber: validPhoneNumber,
        }).getValue()

        // Act
        const result = exchange.startProcessing('tx-123')

        // Assert
        expect(result.isOk()).toBe(true)
        expect(exchange.status.isProcessing()).toBe(true)
        expect(exchange.pointTransactionId).toBe('tx-123')
      })

      it('should fail when already processing', () => {
        // Arrange
        const exchange = GiftExchange.create({
          userId: validUserId,
          goodsCode: validGoodsCode,
          goodsName: validGoodsName,
          pointCost: validPointCost,
          phoneNumber: validPhoneNumber,
        }).getValue()
        exchange.startProcessing('tx-123')

        // Act
        const result = exchange.startProcessing('tx-456')

        // Assert
        expect(result.isErr()).toBe(true)
        expect(result.getError()).toBeInstanceOf(BusinessRuleError)
      })
    })

    describe('complete', () => {
      it('should transition from PROCESSING to COMPLETED', () => {
        // Arrange
        const exchange = GiftExchange.create({
          userId: validUserId,
          goodsCode: validGoodsCode,
          goodsName: validGoodsName,
          pointCost: validPointCost,
          phoneNumber: validPhoneNumber,
        }).getValue()
        exchange.startProcessing('tx-123')

        const giftishowResponse = { orderNo: 'ORD123', pinNo: 'PIN456' }

        // Act
        const result = exchange.complete(giftishowResponse)

        // Assert
        expect(result.isOk()).toBe(true)
        expect(exchange.status.isCompleted()).toBe(true)
        expect(exchange.giftishowResponse).toEqual(giftishowResponse)
        expect(exchange.completedAt).toBeDefined()
      })

      it('should fail when not in PROCESSING state', () => {
        // Arrange
        const exchange = GiftExchange.create({
          userId: validUserId,
          goodsCode: validGoodsCode,
          goodsName: validGoodsName,
          pointCost: validPointCost,
          phoneNumber: validPhoneNumber,
        }).getValue()

        // Act (still in PENDING)
        const result = exchange.complete({ orderNo: 'ORD123' })

        // Assert
        expect(result.isErr()).toBe(true)
        expect(result.getError()).toBeInstanceOf(BusinessRuleError)
      })
    })

    describe('fail', () => {
      it('should transition from PROCESSING to FAILED', () => {
        // Arrange
        const exchange = GiftExchange.create({
          userId: validUserId,
          goodsCode: validGoodsCode,
          goodsName: validGoodsName,
          pointCost: validPointCost,
          phoneNumber: validPhoneNumber,
        }).getValue()
        exchange.startProcessing('tx-123')

        // Act
        const result = exchange.fail('API call failed')

        // Assert
        expect(result.isOk()).toBe(true)
        expect(exchange.status.isFailed()).toBe(true)
        expect(exchange.errorMessage).toBe('API call failed')
      })

      it('should fail when not in PROCESSING state', () => {
        // Arrange
        const exchange = GiftExchange.create({
          userId: validUserId,
          goodsCode: validGoodsCode,
          goodsName: validGoodsName,
          pointCost: validPointCost,
          phoneNumber: validPhoneNumber,
        }).getValue()

        // Act (still in PENDING)
        const result = exchange.fail('Some error')

        // Assert
        expect(result.isErr()).toBe(true)
      })
    })

    describe('retry', () => {
      it('should transition from FAILED to PROCESSING', () => {
        // Arrange
        const exchange = GiftExchange.create({
          userId: validUserId,
          goodsCode: validGoodsCode,
          goodsName: validGoodsName,
          pointCost: validPointCost,
          phoneNumber: validPhoneNumber,
        }).getValue()
        exchange.startProcessing('tx-123')
        exchange.fail('First attempt failed')

        // Act
        const result = exchange.retry()

        // Assert
        expect(result.isOk()).toBe(true)
        expect(exchange.status.isProcessing()).toBe(true)
        expect(exchange.errorMessage).toBeNull() // Error cleared
      })

      it('should fail when not in FAILED state', () => {
        // Arrange
        const exchange = GiftExchange.create({
          userId: validUserId,
          goodsCode: validGoodsCode,
          goodsName: validGoodsName,
          pointCost: validPointCost,
          phoneNumber: validPhoneNumber,
        }).getValue()

        // Act (in PENDING)
        const result = exchange.retry()

        // Assert
        expect(result.isErr()).toBe(true)
      })
    })
  })

  describe('GiftExchange query methods', () => {
    describe('canRetry', () => {
      it('should return true when in FAILED state', () => {
        // Arrange
        const exchange = GiftExchange.create({
          userId: validUserId,
          goodsCode: validGoodsCode,
          goodsName: validGoodsName,
          pointCost: validPointCost,
          phoneNumber: validPhoneNumber,
        }).getValue()
        exchange.startProcessing('tx-123')
        exchange.fail('Failed')

        // Assert
        expect(exchange.canRetry()).toBe(true)
      })

      it('should return false for other states', () => {
        const exchange = GiftExchange.create({
          userId: validUserId,
          goodsCode: validGoodsCode,
          goodsName: validGoodsName,
          pointCost: validPointCost,
          phoneNumber: validPhoneNumber,
        }).getValue()

        expect(exchange.canRetry()).toBe(false) // PENDING

        exchange.startProcessing('tx-123')
        expect(exchange.canRetry()).toBe(false) // PROCESSING

        exchange.complete({ orderNo: 'ORD123' })
        expect(exchange.canRetry()).toBe(false) // COMPLETED
      })
    })

    describe('isComplete', () => {
      it('should return true only when COMPLETED', () => {
        const exchange = GiftExchange.create({
          userId: validUserId,
          goodsCode: validGoodsCode,
          goodsName: validGoodsName,
          pointCost: validPointCost,
          phoneNumber: validPhoneNumber,
        }).getValue()

        expect(exchange.isComplete()).toBe(false) // PENDING

        exchange.startProcessing('tx-123')
        expect(exchange.isComplete()).toBe(false) // PROCESSING

        exchange.complete({ orderNo: 'ORD123' })
        expect(exchange.isComplete()).toBe(true) // COMPLETED
      })
    })
  })
})
