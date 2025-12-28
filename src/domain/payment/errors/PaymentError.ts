/**
 * Payment Domain Errors
 *
 * 결제 도메인 전용 에러 클래스들
 * - PaymentNotFoundError: 결제를 찾을 수 없음
 * - PaymentAlreadyCompletedError: 이미 완료된 결제
 * - PaymentNotRefundableError: 환불 불가능한 결제
 * - PaymentGatewayError: 결제 게이트웨이 오류
 * - InvalidPaymentStateError: 잘못된 결제 상태
 */

import { NotFoundError, BusinessRuleError, InfrastructureError } from '@/domain/errors'

/**
 * 결제를 찾을 수 없음
 */
export class PaymentNotFoundError extends NotFoundError {
  override readonly code = 'PAYMENT_NOT_FOUND'

  constructor(paymentId: string) {
    super(`결제를 찾을 수 없습니다: ${paymentId}`, 'Payment', paymentId)
  }

  /**
   * 주문 ID로 결제를 찾을 수 없는 경우
   */
  static byOrderId(orderId: string): PaymentNotFoundError {
    const error = new PaymentNotFoundError(orderId)
    // resourceId를 orderId로 설정
    Object.defineProperty(error, 'resourceId', { value: orderId })
    return error
  }
}

/**
 * 이미 완료된 결제
 */
export class PaymentAlreadyCompletedError extends BusinessRuleError {
  override readonly code = 'PAYMENT_ALREADY_COMPLETED'

  constructor(paymentId: string) {
    super(`결제가 이미 완료되었습니다: ${paymentId}`, 'PaymentCompletion')
  }
}

/**
 * 환불 불가능한 결제
 */
export class PaymentNotRefundableError extends BusinessRuleError {
  override readonly code = 'PAYMENT_NOT_REFUNDABLE'

  constructor(paymentId: string, reason: string) {
    super(`환불할 수 없는 결제입니다: ${paymentId}. 사유: ${reason}`, 'PaymentRefund')
  }
}

/**
 * 결제 게이트웨이 오류
 */
export class PaymentGatewayError extends InfrastructureError {
  override readonly code = 'PAYMENT_GATEWAY_ERROR'
  readonly gatewayErrorCode?: string

  constructor(message: string, gatewayErrorCode?: string, originalError?: Error) {
    super(message, originalError)
    this.gatewayErrorCode = gatewayErrorCode
  }

  /**
   * 일반 Error에서 PaymentGatewayError 생성
   */
  static fromError(error: Error, context: string): PaymentGatewayError {
    return new PaymentGatewayError(`${context}: ${error.message}`, undefined, error)
  }
}

/**
 * 잘못된 결제 상태
 */
export class InvalidPaymentStateError extends BusinessRuleError {
  override readonly code = 'INVALID_PAYMENT_STATE'
  readonly currentState: string
  readonly attemptedState: string

  constructor(currentState: string, attemptedState: string) {
    super(
      `잘못된 상태 전이입니다: ${currentState}에서 ${attemptedState}(으)로 변경할 수 없습니다`,
      'PaymentStateTransition'
    )
    this.currentState = currentState
    this.attemptedState = attemptedState
  }
}
