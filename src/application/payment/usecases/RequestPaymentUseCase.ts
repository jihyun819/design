/**
 * RequestPaymentUseCase
 *
 * 결제 요청 유스케이스
 * - 결제 수단 선택 확인
 * - 토스페이먼츠 결제 요청
 */

import { Result } from '@/shared/result'
import { ValidationError, BusinessRuleError } from '@/domain/errors'
import type { TossPaymentWidgets, PaymentMethodsWidget } from '@/types/tosspayments'
import {
  IPaymentWidgetGateway,
  WidgetGatewayError,
} from '../ports/IPaymentWidgetGateway'

/**
 * 결제 요청 입력
 */
export interface RequestPaymentInput {
  /** 토스 위젯 인스턴스 */
  widgets: TossPaymentWidgets
  /** 결제 수단 위젯 인스턴스 */
  paymentMethodsWidget: PaymentMethodsWidget
  /** 주문 ID */
  orderId: string
  /** 주문명 */
  orderName: string
  /** 성공 URL */
  successUrl: string
  /** 실패 URL */
  failUrl: string
  /** 고객 이메일 (선택) */
  customerEmail?: string
  /** 고객 이름 (선택) */
  customerName?: string
  /** 고객 휴대폰 (선택) */
  customerMobilePhone?: string
}

/**
 * 결제 요청 에러 타입
 */
export class PaymentMethodNotSelectedError extends BusinessRuleError {
  override readonly code = 'PAYMENT_METHOD_NOT_SELECTED'

  constructor() {
    super('결제를 진행하려면 카드, 계좌이체 등 원하시는 결제 수단을 먼저 선택해주세요.')
  }
}

/**
 * 결제 요청 결과
 */
export interface RequestPaymentOutput {
  /** 선택된 결제 수단 코드 */
  selectedMethodCode: string
}

/**
 * 결제 요청 유스케이스
 *
 * 결제 수단 선택을 확인하고 결제를 요청합니다.
 */
export class RequestPaymentUseCase {
  constructor(private readonly widgetGateway: IPaymentWidgetGateway) {}

  /**
   * 결제 요청 실행
   */
  async execute(
    input: RequestPaymentInput
  ): Promise<
    Result<
      RequestPaymentOutput,
      ValidationError | PaymentMethodNotSelectedError | WidgetGatewayError
    >
  > {
    // 1. 입력 검증
    const validationResult = this.validateInput(input)
    if (validationResult.isErr()) {
      return Result.err(validationResult.getError())
    }

    // 2. 선택된 결제 수단 확인
    const methodResult = await this.widgetGateway.getSelectedPaymentMethod(
      input.paymentMethodsWidget
    )

    if (methodResult.isErr()) {
      return Result.err(methodResult.getError())
    }

    const { method } = methodResult.getValue()

    // 결제 수단이 선택되지 않았으면 에러
    if (!method || !method.code) {
      return Result.err(new PaymentMethodNotSelectedError())
    }

    // 3. 결제 요청
    const requestResult = await this.widgetGateway.requestPayment({
      widgets: input.widgets,
      orderId: input.orderId,
      orderName: input.orderName,
      successUrl: input.successUrl,
      failUrl: input.failUrl,
      customerEmail: input.customerEmail,
      customerName: input.customerName,
      customerMobilePhone: input.customerMobilePhone,
    })

    if (requestResult.isErr()) {
      return Result.err(requestResult.getError())
    }

    // 4. 결과 반환
    return Result.ok({
      selectedMethodCode: method.code,
    })
  }

  /**
   * 입력 검증
   */
  private validateInput(input: RequestPaymentInput): Result<void, ValidationError> {
    if (!input.widgets) {
      return Result.err(new ValidationError('위젯 인스턴스가 없습니다'))
    }

    if (!input.paymentMethodsWidget) {
      return Result.err(new ValidationError('결제 수단 위젯이 없습니다'))
    }

    if (!input.orderId) {
      return Result.err(new ValidationError('주문 ID가 없습니다'))
    }

    if (!input.orderName) {
      return Result.err(new ValidationError('주문명이 없습니다'))
    }

    if (!input.successUrl) {
      return Result.err(new ValidationError('성공 URL이 없습니다'))
    }

    if (!input.failUrl) {
      return Result.err(new ValidationError('실패 URL이 없습니다'))
    }

    return Result.ok(undefined)
  }
}
