/**
 * RequestPaymentUseCase Tests
 *
 * 결제 요청 유스케이스 테스트
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors'
import {
  RequestPaymentUseCase,
  RequestPaymentInput,
  PaymentMethodNotSelectedError,
} from '@/application/payment/usecases/RequestPaymentUseCase'
import {
  IPaymentWidgetGateway,
  WidgetGatewayError,
} from '@/application/payment/ports/IPaymentWidgetGateway'

// ============================================================================
// Mocks
// ============================================================================

const createMockWidgetGateway = (): jest.Mocked<IPaymentWidgetGateway> => ({
  loadWidget: jest.fn(),
  renderPaymentMethods: jest.fn(),
  getSelectedPaymentMethod: jest.fn(),
  requestPayment: jest.fn(),
})

const createMockWidgets = () => ({
  setAmount: jest.fn(),
  renderPaymentMethods: jest.fn(),
  requestPayment: jest.fn(),
})

const createMockPaymentMethodsWidget = () => ({
  getSelectedPaymentMethod: jest.fn(),
  updateAmount: jest.fn(),
})

// ============================================================================
// Fixtures
// ============================================================================

const createValidInput = (): RequestPaymentInput => ({
  widgets: createMockWidgets() as any,
  paymentMethodsWidget: createMockPaymentMethodsWidget() as any,
  orderId: 'ORD-12345',
  orderName: '기본 운세 보고서',
  successUrl: 'https://example.com/payment/success',
  failUrl: 'https://example.com/payment/fail',
})

const validPaymentMethod = {
  code: 'CARD',
  cardInfo: {
    issuerCode: 'SHINHAN',
    acquirerCode: 'SHINHAN',
    number: '****1234',
    installmentPlanMonths: 0,
    isInterestFree: false,
  },
}

// ============================================================================
// Tests
// ============================================================================

describe('RequestPaymentUseCase', () => {
  let useCase: RequestPaymentUseCase
  let mockWidgetGateway: jest.Mocked<IPaymentWidgetGateway>

  beforeEach(() => {
    mockWidgetGateway = createMockWidgetGateway()
    useCase = new RequestPaymentUseCase(mockWidgetGateway)
  })

  describe('입력 검증', () => {
    it('widgets가 없으면 ValidationError 반환', async () => {
      const input = { ...createValidInput(), widgets: null as any }

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
      expect(result.getError().message).toContain('위젯 인스턴스')
    })

    it('paymentMethodsWidget이 없으면 ValidationError 반환', async () => {
      const input = { ...createValidInput(), paymentMethodsWidget: null as any }

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
      expect(result.getError().message).toContain('결제 수단 위젯')
    })

    it('orderId가 없으면 ValidationError 반환', async () => {
      const input = { ...createValidInput(), orderId: '' }

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
      expect(result.getError().message).toContain('주문 ID')
    })

    it('orderName이 없으면 ValidationError 반환', async () => {
      const input = { ...createValidInput(), orderName: '' }

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
      expect(result.getError().message).toContain('주문명')
    })

    it('successUrl이 없으면 ValidationError 반환', async () => {
      const input = { ...createValidInput(), successUrl: '' }

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
      expect(result.getError().message).toContain('성공 URL')
    })

    it('failUrl이 없으면 ValidationError 반환', async () => {
      const input = { ...createValidInput(), failUrl: '' }

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
      expect(result.getError().message).toContain('실패 URL')
    })
  })

  describe('결제 수단 선택 확인', () => {
    it('결제 수단 조회 실패 시 WidgetGatewayError 반환', async () => {
      const input = createValidInput()
      const getMethodError = WidgetGatewayError.requestFailed('결제 수단 조회 실패')
      mockWidgetGateway.getSelectedPaymentMethod.mockResolvedValue(
        Result.err(getMethodError)
      )

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe(getMethodError)
    })

    it('결제 수단이 선택되지 않았으면 PaymentMethodNotSelectedError 반환', async () => {
      const input = createValidInput()
      mockWidgetGateway.getSelectedPaymentMethod.mockResolvedValue(
        Result.ok({ method: null })
      )

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentMethodNotSelectedError)
    })

    it('결제 수단 code가 없으면 PaymentMethodNotSelectedError 반환', async () => {
      const input = createValidInput()
      mockWidgetGateway.getSelectedPaymentMethod.mockResolvedValue(
        Result.ok({ method: { code: '' } as any })
      )

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(PaymentMethodNotSelectedError)
    })
  })

  describe('결제 요청', () => {
    beforeEach(() => {
      mockWidgetGateway.getSelectedPaymentMethod.mockResolvedValue(
        Result.ok({ method: validPaymentMethod })
      )
    })

    it('결제 요청 실패 시 WidgetGatewayError 반환', async () => {
      const input = createValidInput()
      const requestError = WidgetGatewayError.requestFailed('결제 요청 실패')
      mockWidgetGateway.requestPayment.mockResolvedValue(Result.err(requestError))

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe(requestError)
    })

    it('결제 요청에 올바른 파라미터 전달', async () => {
      const input = createValidInput()
      mockWidgetGateway.requestPayment.mockResolvedValue(Result.ok(undefined))

      await useCase.execute(input)

      expect(mockWidgetGateway.requestPayment).toHaveBeenCalledWith({
        widgets: input.widgets,
        orderId: input.orderId,
        orderName: input.orderName,
        successUrl: input.successUrl,
        failUrl: input.failUrl,
        customerEmail: undefined,
        customerName: undefined,
        customerMobilePhone: undefined,
      })
    })

    it('선택적 고객 정보도 전달됨', async () => {
      const input: RequestPaymentInput = {
        ...createValidInput(),
        customerEmail: 'test@example.com',
        customerName: '홍길동',
        customerMobilePhone: '010-1234-5678',
      }
      mockWidgetGateway.requestPayment.mockResolvedValue(Result.ok(undefined))

      await useCase.execute(input)

      expect(mockWidgetGateway.requestPayment).toHaveBeenCalledWith(
        expect.objectContaining({
          customerEmail: 'test@example.com',
          customerName: '홍길동',
          customerMobilePhone: '010-1234-5678',
        })
      )
    })
  })

  describe('성공 케이스', () => {
    beforeEach(() => {
      mockWidgetGateway.getSelectedPaymentMethod.mockResolvedValue(
        Result.ok({ method: validPaymentMethod })
      )
      mockWidgetGateway.requestPayment.mockResolvedValue(Result.ok(undefined))
    })

    it('모든 단계 성공 시 결제 수단 코드 반환', async () => {
      const input = createValidInput()

      const result = await useCase.execute(input)

      expect(result.isOk()).toBe(true)
      expect(result.getValue().selectedMethodCode).toBe('CARD')
    })
  })
})
