/**
 * IPaymentWidgetGateway
 *
 * 결제 위젯 게이트웨이 포트 (Application Layer)
 * - 토스페이먼츠 위젯 SDK와의 상호작용을 추상화
 * - Infrastructure에서 구체적 구현 제공
 */

import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors'
import type { TossPaymentWidgets, PaymentMethodsWidget, PaymentMethod } from '@/types/tosspayments'

/**
 * 위젯 게이트웨이 전용 에러
 */
export class WidgetGatewayError extends InfrastructureError {
  override readonly code: string = 'WIDGET_GATEWAY_ERROR'

  constructor(
    message: string,
    public readonly phase: 'load' | 'render' | 'request',
    originalError?: Error
  ) {
    super(message, originalError)
  }

  static loadFailed(reason: string, originalError?: Error): WidgetGatewayError {
    return new WidgetGatewayError(
      `결제 위젯 로딩 실패: ${reason}`,
      'load',
      originalError
    )
  }

  static renderFailed(reason: string, originalError?: Error): WidgetGatewayError {
    return new WidgetGatewayError(
      `결제 위젯 렌더링 실패: ${reason}`,
      'render',
      originalError
    )
  }

  static requestFailed(reason: string, originalError?: Error): WidgetGatewayError {
    return new WidgetGatewayError(
      `결제 요청 실패: ${reason}`,
      'request',
      originalError
    )
  }
}

/**
 * SDK 로드 파라미터
 */
export interface LoadWidgetParams {
  clientKey: string
  customerKey: string
}

/**
 * SDK 로드 결과
 */
export interface LoadWidgetResult {
  widgets: TossPaymentWidgets
}

/**
 * 위젯 렌더링 파라미터
 */
export interface RenderWidgetParams {
  widgets: TossPaymentWidgets
  selector: string
  amount: number
  currency?: string
  variantKey?: string
}

/**
 * 위젯 렌더링 결과
 */
export interface RenderWidgetResult {
  paymentMethodsWidget: PaymentMethodsWidget
}

/**
 * 결제 요청 파라미터
 */
export interface RequestPaymentParams {
  widgets: TossPaymentWidgets
  orderId: string
  orderName: string
  successUrl: string
  failUrl: string
  customerEmail?: string
  customerName?: string
  customerMobilePhone?: string
}

/**
 * 결제 수단 선택 결과
 */
export interface GetSelectedMethodResult {
  method: PaymentMethod | null
}

/**
 * 결제 위젯 게이트웨이 인터페이스
 *
 * 토스페이먼츠 위젯 SDK와의 상호작용을 추상화합니다.
 * Infrastructure 레이어에서 TossWidgetGateway로 구현됩니다.
 */
export interface IPaymentWidgetGateway {
  /**
   * 토스페이먼츠 SDK 로드 및 위젯 인스턴스 생성
   *
   * @param params - 클라이언트 키, 고객 키
   * @returns Result<LoadWidgetResult, WidgetGatewayError>
   */
  loadWidget(params: LoadWidgetParams): Promise<Result<LoadWidgetResult, WidgetGatewayError>>

  /**
   * 결제 수단 위젯 렌더링
   *
   * @param params - 위젯 인스턴스, 셀렉터, 금액
   * @returns Result<RenderWidgetResult, WidgetGatewayError>
   */
  renderPaymentMethods(params: RenderWidgetParams): Promise<Result<RenderWidgetResult, WidgetGatewayError>>

  /**
   * 선택된 결제 수단 조회
   *
   * @param paymentMethodsWidget - 결제 수단 위젯 인스턴스
   * @returns Result<GetSelectedMethodResult, WidgetGatewayError>
   */
  getSelectedPaymentMethod(
    paymentMethodsWidget: PaymentMethodsWidget
  ): Promise<Result<GetSelectedMethodResult, WidgetGatewayError>>

  /**
   * 결제 요청
   *
   * @param params - 결제 요청 파라미터
   * @returns Result<void, WidgetGatewayError>
   */
  requestPayment(params: RequestPaymentParams): Promise<Result<void, WidgetGatewayError>>
}
