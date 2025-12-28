/**
 * InitializeWidgetUseCase Tests
 *
 * 결제 위젯 초기화 유스케이스 테스트
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors'
import {
  InitializeWidgetUseCase,
  InitializeWidgetInput,
  PaymentInfo,
  PreparePaymentFn,
} from '@/application/payment/usecases/InitializeWidgetUseCase'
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

const createMockPreparePayment = (): jest.MockedFunction<PreparePaymentFn> =>
  jest.fn()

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

const validInput: InitializeWidgetInput = {
  productId: 'basic',
  amount: 29000,
  orderName: '기본 운세 보고서',
  clientKey: 'test_client_key',
  selector: '#payment-widget',
}

const validPaymentInfo: PaymentInfo = {
  orderId: 'ORD-12345',
  customerKey: 'user-uuid-123',
  amount: 29000,
  orderName: '기본 운세 보고서',
}

// ============================================================================
// Tests
// ============================================================================

describe('InitializeWidgetUseCase', () => {
  let useCase: InitializeWidgetUseCase
  let mockWidgetGateway: jest.Mocked<IPaymentWidgetGateway>
  let mockPreparePayment: jest.MockedFunction<PreparePaymentFn>
  let mockWidgets: ReturnType<typeof createMockWidgets>
  let mockPaymentMethodsWidget: ReturnType<typeof createMockPaymentMethodsWidget>

  beforeEach(() => {
    mockWidgetGateway = createMockWidgetGateway()
    mockPreparePayment = createMockPreparePayment()
    mockWidgets = createMockWidgets()
    mockPaymentMethodsWidget = createMockPaymentMethodsWidget()

    useCase = new InitializeWidgetUseCase(mockWidgetGateway, mockPreparePayment)
  })

  describe('입력 검증', () => {
    it('productId가 비어있으면 ValidationError 반환', async () => {
      const input = { ...validInput, productId: '' }

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
      expect(result.getError().message).toContain('상품 ID')
    })

    it('amount가 0 이하면 ValidationError 반환', async () => {
      const input = { ...validInput, amount: 0 }

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
      expect(result.getError().message).toContain('결제 금액')
    })

    it('orderName이 비어있으면 ValidationError 반환', async () => {
      const input = { ...validInput, orderName: '' }

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
      expect(result.getError().message).toContain('주문명')
    })

    it('clientKey가 비어있으면 ValidationError 반환', async () => {
      const input = { ...validInput, clientKey: '' }

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
      expect(result.getError().message).toContain('클라이언트 키')
    })

    it('selector가 비어있으면 ValidationError 반환', async () => {
      const input = { ...validInput, selector: '' }

      const result = await useCase.execute(input)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(ValidationError)
      expect(result.getError().message).toContain('위젯 셀렉터')
    })
  })

  describe('결제 준비', () => {
    it('결제 준비 API 호출 실패 시 에러 반환', async () => {
      const prepareError = new ValidationError('인증되지 않은 사용자입니다')
      mockPreparePayment.mockResolvedValue(Result.err(prepareError))

      const result = await useCase.execute(validInput)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe(prepareError)
      expect(mockWidgetGateway.loadWidget).not.toHaveBeenCalled()
    })

    it('결제 준비 API에 올바른 파라미터 전달', async () => {
      mockPreparePayment.mockResolvedValue(Result.ok(validPaymentInfo))
      mockWidgetGateway.loadWidget.mockResolvedValue(
        Result.err(WidgetGatewayError.loadFailed('테스트 중단'))
      )

      await useCase.execute(validInput)

      expect(mockPreparePayment).toHaveBeenCalledWith({
        productId: validInput.productId,
        amount: validInput.amount,
        orderName: validInput.orderName,
      })
    })
  })

  describe('SDK 로드', () => {
    beforeEach(() => {
      mockPreparePayment.mockResolvedValue(Result.ok(validPaymentInfo))
    })

    it('SDK 로드 실패 시 WidgetGatewayError 반환', async () => {
      const loadError = WidgetGatewayError.loadFailed('네트워크 오류')
      mockWidgetGateway.loadWidget.mockResolvedValue(Result.err(loadError))

      const result = await useCase.execute(validInput)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe(loadError)
    })

    it('SDK 로드에 올바른 파라미터 전달', async () => {
      mockWidgetGateway.loadWidget.mockResolvedValue(
        Result.ok({ widgets: mockWidgets as any })
      )
      mockWidgetGateway.renderPaymentMethods.mockResolvedValue(
        Result.err(WidgetGatewayError.renderFailed('테스트 중단'))
      )

      await useCase.execute(validInput)

      expect(mockWidgetGateway.loadWidget).toHaveBeenCalledWith({
        clientKey: validInput.clientKey,
        customerKey: validPaymentInfo.customerKey,
      })
    })
  })

  describe('위젯 렌더링', () => {
    beforeEach(() => {
      mockPreparePayment.mockResolvedValue(Result.ok(validPaymentInfo))
      mockWidgetGateway.loadWidget.mockResolvedValue(
        Result.ok({ widgets: mockWidgets as any })
      )
    })

    it('위젯 렌더링 실패 시 WidgetGatewayError 반환', async () => {
      const renderError = WidgetGatewayError.renderFailed('DOM 요소를 찾을 수 없습니다')
      mockWidgetGateway.renderPaymentMethods.mockResolvedValue(Result.err(renderError))

      const result = await useCase.execute(validInput)

      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBe(renderError)
    })

    it('위젯 렌더링에 올바른 파라미터 전달', async () => {
      mockWidgetGateway.renderPaymentMethods.mockResolvedValue(
        Result.ok({ paymentMethodsWidget: mockPaymentMethodsWidget as any })
      )

      await useCase.execute(validInput)

      expect(mockWidgetGateway.renderPaymentMethods).toHaveBeenCalledWith({
        widgets: mockWidgets,
        selector: validInput.selector,
        amount: validPaymentInfo.amount,
      })
    })
  })

  describe('성공 케이스', () => {
    beforeEach(() => {
      mockPreparePayment.mockResolvedValue(Result.ok(validPaymentInfo))
      mockWidgetGateway.loadWidget.mockResolvedValue(
        Result.ok({ widgets: mockWidgets as any })
      )
      mockWidgetGateway.renderPaymentMethods.mockResolvedValue(
        Result.ok({ paymentMethodsWidget: mockPaymentMethodsWidget as any })
      )
    })

    it('모든 단계 성공 시 위젯 인스턴스 반환', async () => {
      const result = await useCase.execute(validInput)

      expect(result.isOk()).toBe(true)
      const output = result.getValue()
      expect(output.widgets).toBe(mockWidgets)
      expect(output.paymentMethodsWidget).toBe(mockPaymentMethodsWidget)
      expect(output.paymentInfo).toEqual(validPaymentInfo)
    })

    it('3단계 프로세스가 순서대로 실행됨', async () => {
      await useCase.execute(validInput)

      // 호출 순서 확인
      const prepareCallOrder = mockPreparePayment.mock.invocationCallOrder[0]
      const loadCallOrder = mockWidgetGateway.loadWidget.mock.invocationCallOrder[0]
      const renderCallOrder = mockWidgetGateway.renderPaymentMethods.mock.invocationCallOrder[0]

      expect(prepareCallOrder).toBeLessThan(loadCallOrder)
      expect(loadCallOrder).toBeLessThan(renderCallOrder)
    })
  })
})
