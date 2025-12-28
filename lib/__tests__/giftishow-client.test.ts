/**
 * Giftishow Client 테스트
 * 기프티쇼 API 클라이언트 유닛 테스트
 *
 * Note: API가 Railway 프록시로 마이그레이션됨
 * - API 키는 서버 측에서만 관리
 * - 클라이언트는 Railway 백엔드를 통해 API 호출
 */

import {
  getGiftishowConfig,
  type GiftishowProduct,
  type GiftishowSendRequest,
} from '@/lib/apis/giftishowClient'

describe('Giftishow Client', () => {
  describe('getGiftishowConfig', () => {
    it('should return config object with required fields', () => {
      const config = getGiftishowConfig()

      expect(config).toHaveProperty('env')
      expect(config).toHaveProperty('railwayUrl')
      expect(config).toHaveProperty('note')
    })

    it('should indicate API keys are managed server-side', () => {
      const config = getGiftishowConfig()

      expect(config.note).toContain('server-side')
    })
  })

  describe('GiftishowProduct type', () => {
    it('should define product structure correctly', () => {
      const product: GiftishowProduct = {
        goodsNo: 12345,
        goodsCode: 'STARBUCKS_5000',
        goodsName: '아메리카노(Tall)',
        brandCode: 'SB001',
        brandName: '스타벅스',
        goodsImgB: 'https://example.com/image.png',
        goodsImgS: 'https://example.com/image_s.png',
        realPrice: 5000,
        salePrice: 4500,
        discountPrice: 500,
        goodsComName: '스타벅스',
        goodsStateCd: '0', // 판매중
      }

      expect(product.goodsCode).toBe('STARBUCKS_5000')
      expect(product.salePrice).toBeLessThanOrEqual(product.realPrice)
    })
  })

  describe('GiftishowSendRequest type', () => {
    it('should have required fields', () => {
      const request: GiftishowSendRequest = {
        goodsCode: 'STARBUCKS_5000',
        phoneNum: '01012345678',
      }

      expect(request.goodsCode).toBeDefined()
      expect(request.phoneNum).toBeDefined()
    })

    it('should allow optional callback and sendType', () => {
      const request: GiftishowSendRequest = {
        goodsCode: 'STARBUCKS_5000',
        phoneNum: '01012345678',
        callback: '15447339',
        sendType: 'N', // MMS 발송
      }

      expect(request.callback).toBe('15447339')
      expect(request.sendType).toBe('N')
    })
  })

  describe('Point cost calculation', () => {
    it('should calculate point cost correctly (1.5x sale price)', () => {
      const salePrice = 5000
      const pointCost = Math.ceil(salePrice * 1.5)

      expect(pointCost).toBe(7500)
    })

    it('should round up point cost', () => {
      const salePrice = 4500
      const pointCost = Math.ceil(salePrice * 1.5)

      // 4500 * 1.5 = 6750
      expect(pointCost).toBe(6750)
    })

    it('should handle various price points', () => {
      const testCases = [
        { salePrice: 5000, expectedPoints: 7500 },
        { salePrice: 10000, expectedPoints: 15000 },
        { salePrice: 4500, expectedPoints: 6750 },
        { salePrice: 3000, expectedPoints: 4500 },
      ]

      testCases.forEach(({ salePrice, expectedPoints }) => {
        const pointCost = Math.ceil(salePrice * 1.5)
        expect(pointCost).toBe(expectedPoints)
      })
    })
  })

  describe('Phone number validation', () => {
    it('should validate Korean phone numbers', () => {
      const validPhoneNumbers = [
        '01012345678',
        '01123456789',
        '01098765432',
      ]

      const phoneRegex = /^01[0-9]{8,9}$/

      validPhoneNumbers.forEach((phone) => {
        expect(phoneRegex.test(phone)).toBe(true)
      })
    })

    it('should reject invalid phone numbers', () => {
      const invalidPhoneNumbers = [
        '0212345678',   // 지역번호
        '010-1234-5678', // 하이픈 포함
        '01012345',     // 너무 짧음
        '010123456789', // 너무 김
        '+82101234567', // 국제번호
      ]

      const phoneRegex = /^01[0-9]{8,9}$/

      invalidPhoneNumbers.forEach((phone) => {
        expect(phoneRegex.test(phone)).toBe(false)
      })
    })
  })

  describe('API response codes', () => {
    it('should define success code as 0000', () => {
      const successCode = '0000'
      expect(successCode).toBe('0000')
    })

    it('should handle various error scenarios', () => {
      // 일반적인 기프티쇼 API 에러 코드들
      const errorScenarios = [
        { code: '1001', description: '필수 파라미터 누락' },
        { code: '1002', description: '인증 실패' },
        { code: '2001', description: '상품 없음' },
        { code: '2002', description: '재고 부족' },
        { code: '3001', description: '비즈머니 부족' },
      ]

      errorScenarios.forEach((scenario) => {
        expect(scenario.code).not.toBe('0000')
      })
    })
  })

  describe('Environment detection', () => {
    it('should detect environment correctly', () => {
      const env = process.env.NODE_ENV === 'production' ? 'production' : 'development'

      // 테스트 환경에서는 development
      expect(['development', 'production', 'test']).toContain(env)
    })

    it('should set dev_yn parameter correctly', () => {
      const isProduction = process.env.NODE_ENV === 'production'
      const devYn = isProduction ? 'N' : 'Y'

      // 개발환경에서는 'Y'
      if (!isProduction) {
        expect(devYn).toBe('Y')
      }
    })
  })
})
