/**
 * TossWidgetGateway Tests
 *
 * 토스페이먼츠 위젯 게이트웨이 테스트
 */

import { TossWidgetGateway } from '@/infrastructure/payment/TossWidgetGateway'
import { WidgetGatewayError } from '@/application/payment/ports/IPaymentWidgetGateway'

// ============================================================================
// Mocks
// ============================================================================

const mockWidgets = {
  setAmount: jest.fn(),
  renderPaymentMethods: jest.fn(),
  requestPayment: jest.fn(),
}

const mockPaymentMethodsWidget = {
  getSelectedPaymentMethod: jest.fn(),
  updateAmount: jest.fn(),
}

const mockTossPaymentsInstance = {
  widgets: jest.fn().mockReturnValue(mockWidgets),
}

// loadTossPayments 모킹
jest.mock('@tosspayments/tosspayments-sdk', () => ({
  loadTossPayments: jest.fn().mockResolvedValue({
    widgets: jest.fn().mockReturnValue({
      setAmount: jest.fn(),
      renderPaymentMethods: jest.fn(),
      requestPayment: jest.fn(),
    }),
  }),
}))

import { loadTossPayments } from '@tosspayments/tosspayments-sdk'

// ============================================================================
// Tests
// ============================================================================

describe('TossWidgetGateway', () => {
  let gateway: TossWidgetGateway

  beforeEach(() => {
    jest.clearAllMocks()
    gateway = new TossWidgetGateway()
  })

  describe('loadWidget', () => {
    it('clientKey가 없으면 에러 반환', async () => {
      const result = await gateway.loadWidget({
        clientKey: '',
        customerKey: 'user-123',
      })

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(WidgetGatewayError)
      expect(result.getError().message).toContain('클라이언트 키')
    })

    it('customerKey가 없으면 에러 반환', async () => {
      const result = await gateway.loadWidget({
        clientKey: 'test_key',
        customerKey: '',
      })

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(WidgetGatewayError)
      expect(result.getError().message).toContain('고객 키')
    })

    it('성공 시 위젯 인스턴스 반환', async () => {
      const result = await gateway.loadWidget({
        clientKey: 'test_client_key',
        customerKey: 'user-123',
      })

      expect(result.isOk()).toBe(true)
      expect(result.getValue()).toHaveProperty('widgets')
    })

    it('SDK 로드 실패 시 에러 반환', async () => {
      const mockLoad = loadTossPayments as jest.Mock
      mockLoad.mockRejectedValueOnce(new Error('네트워크 오류'))

      const result = await gateway.loadWidget({
        clientKey: 'test_client_key',
        customerKey: 'user-123',
      })

      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('네트워크 오류')
    })
  })

  describe('renderPaymentMethods', () => {
    const mockWidgetsInstance = {
      setAmount: jest.fn().mockResolvedValue(undefined),
      renderPaymentMethods: jest.fn().mockResolvedValue(mockPaymentMethodsWidget),
      requestPayment: jest.fn(),
    }

    it('widgets가 없으면 에러 반환', async () => {
      const result = await gateway.renderPaymentMethods({
        widgets: null as any,
        selector: '#payment-widget',
        amount: 29000,
      })

      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('위젯 인스턴스')
    })

    it('amount가 0 이하면 에러 반환', async () => {
      const result = await gateway.renderPaymentMethods({
        widgets: mockWidgetsInstance as any,
        selector: '#payment-widget',
        amount: 0,
      })

      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('결제 금액')
    })

    it('성공 시 paymentMethodsWidget 반환', async () => {
      const result = await gateway.renderPaymentMethods({
        widgets: mockWidgetsInstance as any,
        selector: '#payment-widget',
        amount: 29000,
      })

      expect(result.isOk()).toBe(true)
      expect(result.getValue()).toHaveProperty('paymentMethodsWidget')
    })

    it('setAmount에 올바른 파라미터 전달', async () => {
      await gateway.renderPaymentMethods({
        widgets: mockWidgetsInstance as any,
        selector: '#payment-widget',
        amount: 29000,
        currency: 'KRW',
      })

      expect(mockWidgetsInstance.setAmount).toHaveBeenCalledWith({
        currency: 'KRW',
        value: 29000,
      })
    })

    it('renderPaymentMethods에 올바른 파라미터 전달', async () => {
      await gateway.renderPaymentMethods({
        widgets: mockWidgetsInstance as any,
        selector: '#payment-widget',
        amount: 29000,
        variantKey: 'custom',
      })

      expect(mockWidgetsInstance.renderPaymentMethods).toHaveBeenCalledWith({
        selector: '#payment-widget',
        variantKey: 'custom',
      })
    })
  })

  describe('getSelectedPaymentMethod', () => {
    it('paymentMethodsWidget이 없으면 에러 반환', async () => {
      const result = await gateway.getSelectedPaymentMethod(null as any)

      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('결제 수단 위젯')
    })

    it('성공 시 선택된 결제 수단 반환', async () => {
      const mockWidget = {
        getSelectedPaymentMethod: jest.fn().mockResolvedValue({ code: 'CARD' }),
        updateAmount: jest.fn(),
      }

      const result = await gateway.getSelectedPaymentMethod(mockWidget as any)

      expect(result.isOk()).toBe(true)
      expect(result.getValue().method).toEqual({ code: 'CARD' })
    })

    it('결제 수단이 선택되지 않았으면 null 반환', async () => {
      const mockWidget = {
        getSelectedPaymentMethod: jest.fn().mockResolvedValue(null),
        updateAmount: jest.fn(),
      }

      const result = await gateway.getSelectedPaymentMethod(mockWidget as any)

      expect(result.isOk()).toBe(true)
      expect(result.getValue().method).toBeNull()
    })
  })

  describe('requestPayment', () => {
    const mockWidgetsInstance = {
      setAmount: jest.fn(),
      renderPaymentMethods: jest.fn(),
      requestPayment: jest.fn().mockResolvedValue(undefined),
    }

    it('widgets가 없으면 에러 반환', async () => {
      const result = await gateway.requestPayment({
        widgets: null as any,
        orderId: 'ORD-123',
        orderName: '테스트 상품',
        successUrl: 'https://example.com/success',
        failUrl: 'https://example.com/fail',
      })

      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('위젯 인스턴스')
    })

    it('orderId가 없으면 에러 반환', async () => {
      const result = await gateway.requestPayment({
        widgets: mockWidgetsInstance as any,
        orderId: '',
        orderName: '테스트 상품',
        successUrl: 'https://example.com/success',
        failUrl: 'https://example.com/fail',
      })

      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('주문 ID')
    })

    it('성공 시 Result.ok 반환', async () => {
      const result = await gateway.requestPayment({
        widgets: mockWidgetsInstance as any,
        orderId: 'ORD-123',
        orderName: '테스트 상품',
        successUrl: 'https://example.com/success',
        failUrl: 'https://example.com/fail',
      })

      expect(result.isOk()).toBe(true)
    })

    it('requestPayment에 올바른 파라미터 전달', async () => {
      await gateway.requestPayment({
        widgets: mockWidgetsInstance as any,
        orderId: 'ORD-123',
        orderName: '테스트 상품',
        successUrl: 'https://example.com/success',
        failUrl: 'https://example.com/fail',
        customerEmail: 'test@example.com',
        customerName: '홍길동',
      })

      expect(mockWidgetsInstance.requestPayment).toHaveBeenCalledWith({
        orderId: 'ORD-123',
        orderName: '테스트 상품',
        successUrl: 'https://example.com/success',
        failUrl: 'https://example.com/fail',
        customerEmail: 'test@example.com',
        customerName: '홍길동',
        customerMobilePhone: undefined,
      })
    })

    it('사용자 취소 시 취소 메시지 반환', async () => {
      mockWidgetsInstance.requestPayment.mockRejectedValueOnce(
        new Error('USER_CANCEL')
      )

      const result = await gateway.requestPayment({
        widgets: mockWidgetsInstance as any,
        orderId: 'ORD-123',
        orderName: '테스트 상품',
        successUrl: 'https://example.com/success',
        failUrl: 'https://example.com/fail',
      })

      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('취소')
    })
  })
})
