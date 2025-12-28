/**
 * InitializeWidgetUseCase
 *
 * 결제 위젯 초기화 유스케이스
 * - 결제 준비 API 호출 (PreparePaymentUseCase 또는 직접 호출)
 * - 토스페이먼츠 SDK 로드
 * - 위젯 렌더링
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors'
import { Guard } from '@/shared/guard'
import type { TossPaymentWidgets, PaymentMethodsWidget } from '@/types/tosspayments'
import {
  IPaymentWidgetGateway,
  WidgetGatewayError,
} from '../ports/IPaymentWidgetGateway'

/**
 * 위젯 초기화 입력
 */
export interface InitializeWidgetInput {
  /** 상품 ID */
  productId: string
  /** 결제 금액 */
  amount: number
  /** 주문명 */
  orderName: string
  /** 토스 클라이언트 키 */
  clientKey: string
  /** 위젯 렌더링 DOM 셀렉터 */
  selector: string
}

/**
 * 결제 정보 (API 응답)
 */
export interface PaymentInfo {
  orderId: string
  customerKey: string
  amount: number
  orderName: string
}

/**
 * 위젯 초기화 출력
 */
export interface InitializeWidgetOutput {
  /** 토스 위젯 인스턴스 */
  widgets: TossPaymentWidgets
  /** 결제 수단 위젯 인스턴스 */
  paymentMethodsWidget: PaymentMethodsWidget
  /** 결제 정보 */
  paymentInfo: PaymentInfo
}

/**
 * 결제 준비 API 호출 함수 타입
 */
export type PreparePaymentFn = (params: {
  productId: string
  amount: number
  orderName: string
}) => Promise<Result<PaymentInfo, DomainError>>

/**
 * 위젯 초기화 유스케이스
 *
 * 결제 위젯을 초기화하고 렌더링합니다.
 * 3단계 프로세스: 결제 준비 → SDK 로드 → 위젯 렌더링
 */
export class InitializeWidgetUseCase {
  constructor(
    private readonly widgetGateway: IPaymentWidgetGateway,
    private readonly preparePayment: PreparePaymentFn
  ) {}

  /**
   * 위젯 초기화 실행
   */
  async execute(
    input: InitializeWidgetInput
  ): Promise<Result<InitializeWidgetOutput, ValidationError | DomainError | WidgetGatewayError>> {
    // 1. 입력 검증
    const validationResult = this.validateInput(input)
    if (validationResult.isErr()) {
      return Result.err(validationResult.getError())
    }

    // 2. 결제 준비 API 호출
    const prepareResult = await this.preparePayment({
      productId: input.productId,
      amount: input.amount,
      orderName: input.orderName,
    })

    if (prepareResult.isErr()) {
      return Result.err(prepareResult.getError())
    }

    const paymentInfo = prepareResult.getValue()

    // 3. SDK 로드
    const loadResult = await this.widgetGateway.loadWidget({
      clientKey: input.clientKey,
      customerKey: paymentInfo.customerKey,
    })

    if (loadResult.isErr()) {
      return Result.err(loadResult.getError())
    }

    const { widgets } = loadResult.getValue()

    // 4. 위젯 렌더링
    const renderResult = await this.widgetGateway.renderPaymentMethods({
      widgets,
      selector: input.selector,
      amount: paymentInfo.amount,
    })

    if (renderResult.isErr()) {
      return Result.err(renderResult.getError())
    }

    const { paymentMethodsWidget } = renderResult.getValue()

    // 5. 결과 반환
    return Result.ok({
      widgets,
      paymentMethodsWidget,
      paymentInfo,
    })
  }

  /**
   * 입력 검증
   */
  private validateInput(input: InitializeWidgetInput): Result<void, ValidationError> {
    // productId 검증
    const productIdGuard = Guard.againstEmpty(input.productId, '상품 ID')
    if (productIdGuard.isErr()) {
      return Result.err(productIdGuard.getError())
    }

    // amount 검증
    const amountGuard = Guard.isPositive(input.amount, '결제 금액')
    if (amountGuard.isErr()) {
      return Result.err(amountGuard.getError())
    }

    // orderName 검증
    const orderNameGuard = Guard.againstEmpty(input.orderName, '주문명')
    if (orderNameGuard.isErr()) {
      return Result.err(orderNameGuard.getError())
    }

    // clientKey 검증
    const clientKeyGuard = Guard.againstEmpty(input.clientKey, '클라이언트 키')
    if (clientKeyGuard.isErr()) {
      return Result.err(clientKeyGuard.getError())
    }

    // selector 검증
    const selectorGuard = Guard.againstEmpty(input.selector, '위젯 셀렉터')
    if (selectorGuard.isErr()) {
      return Result.err(selectorGuard.getError())
    }

    return Result.ok(undefined)
  }
}
