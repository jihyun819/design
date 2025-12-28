/**
 * TossWidgetGateway
 *
 * 토스페이먼츠 위젯 SDK 어댑터 (Infrastructure Layer)
 * - IPaymentWidgetGateway 포트의 구체적 구현
 * - 토스페이먼츠 SDK 호출을 Result 타입으로 래핑
 */

import { loadTossPayments } from '@tosspayments/tosspayments-sdk'
import { Result } from '@/shared/result'
import type { PaymentMethodsWidget } from '@/types/tosspayments'
import {
  IPaymentWidgetGateway,
  LoadWidgetParams,
  LoadWidgetResult,
  RenderWidgetParams,
  RenderWidgetResult,
  RequestPaymentParams,
  GetSelectedMethodResult,
  WidgetGatewayError,
} from '@/application/payment/ports/IPaymentWidgetGateway'

/**
 * 토스페이먼츠 위젯 게이트웨이 구현체
 */
export class TossWidgetGateway implements IPaymentWidgetGateway {
  /**
   * 토스페이먼츠 SDK 로드 및 위젯 인스턴스 생성
   */
  async loadWidget(
    params: LoadWidgetParams
  ): Promise<Result<LoadWidgetResult, WidgetGatewayError>> {
    try {
      const { clientKey, customerKey } = params

      if (!clientKey) {
        return Result.err(
          WidgetGatewayError.loadFailed('클라이언트 키가 설정되지 않았습니다')
        )
      }

      if (!customerKey) {
        return Result.err(
          WidgetGatewayError.loadFailed('고객 키가 설정되지 않았습니다')
        )
      }

      const tossPayments = await loadTossPayments(clientKey)
      const widgets = tossPayments.widgets({ customerKey })

      return Result.ok({ widgets })
    } catch (error) {
      const originalError = error instanceof Error ? error : new Error(String(error))
      return Result.err(
        WidgetGatewayError.loadFailed(
          originalError.message || '알 수 없는 오류',
          originalError
        )
      )
    }
  }

  /**
   * 결제 수단 위젯 렌더링
   */
  async renderPaymentMethods(
    params: RenderWidgetParams
  ): Promise<Result<RenderWidgetResult, WidgetGatewayError>> {
    try {
      const { widgets, selector, amount, currency = 'KRW', variantKey = 'widget' } = params

      if (!widgets) {
        return Result.err(
          WidgetGatewayError.renderFailed('위젯 인스턴스가 없습니다')
        )
      }

      if (amount <= 0) {
        return Result.err(
          WidgetGatewayError.renderFailed('결제 금액이 올바르지 않습니다')
        )
      }

      // 금액 설정
      await widgets.setAmount({ currency, value: amount })

      // 결제 수단 렌더링
      const paymentMethodsWidget = await widgets.renderPaymentMethods({
        selector,
        variantKey,
      })

      return Result.ok({ paymentMethodsWidget })
    } catch (error) {
      const originalError = error instanceof Error ? error : new Error(String(error))
      return Result.err(
        WidgetGatewayError.renderFailed(
          originalError.message || '알 수 없는 오류',
          originalError
        )
      )
    }
  }

  /**
   * 선택된 결제 수단 조회
   */
  async getSelectedPaymentMethod(
    paymentMethodsWidget: PaymentMethodsWidget
  ): Promise<Result<GetSelectedMethodResult, WidgetGatewayError>> {
    try {
      if (!paymentMethodsWidget) {
        return Result.err(
          WidgetGatewayError.requestFailed('결제 수단 위젯이 없습니다')
        )
      }

      const method = await paymentMethodsWidget.getSelectedPaymentMethod()
      return Result.ok({ method })
    } catch (error) {
      const originalError = error instanceof Error ? error : new Error(String(error))
      return Result.err(
        WidgetGatewayError.requestFailed(
          originalError.message || '결제 수단 조회 실패',
          originalError
        )
      )
    }
  }

  /**
   * 결제 요청
   */
  async requestPayment(
    params: RequestPaymentParams
  ): Promise<Result<void, WidgetGatewayError>> {
    try {
      const {
        widgets,
        orderId,
        orderName,
        successUrl,
        failUrl,
        customerEmail,
        customerName,
        customerMobilePhone,
      } = params

      if (!widgets) {
        return Result.err(
          WidgetGatewayError.requestFailed('위젯 인스턴스가 없습니다')
        )
      }

      if (!orderId) {
        return Result.err(
          WidgetGatewayError.requestFailed('주문 ID가 없습니다')
        )
      }

      await widgets.requestPayment({
        orderId,
        orderName,
        successUrl,
        failUrl,
        customerEmail,
        customerName,
        customerMobilePhone,
      })

      return Result.ok(undefined)
    } catch (error) {
      const originalError = error instanceof Error ? error : new Error(String(error))
      const errorMessage = originalError.message || '결제 요청 실패'

      // 사용자 취소는 별도 에러로 구분
      const isUserCancel = errorMessage.includes('USER_CANCEL')
      const displayMessage = isUserCancel
        ? '결제가 취소되었습니다'
        : errorMessage

      return Result.err(
        WidgetGatewayError.requestFailed(displayMessage, originalError)
      )
    }
  }
}
