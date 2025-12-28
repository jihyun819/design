/**
 * Payment Gateway Interface
 *
 * 결제 게이트웨이(토스페이먼츠) 추상화 인터페이스
 */

import { Result } from '@/shared/result'
import { Money } from '@/domain/value-objects/Money'
import { PaymentGatewayError, OrderId } from '@/domain/payment'

/**
 * 토스 결제 확인 응답
 */
export interface TossConfirmResponse {
  paymentKey: string
  orderId: string
  status: string
  method: string
  totalAmount: number
  balanceAmount: number
  suppliedAmount: number
  vat: number
  approvedAt: string
  receipt?: {
    url: string
  }
  card?: {
    number: string
    company: string
    installmentPlanMonths: number
    isInterestFree: boolean
    approveNo: string
    useCardPoint: boolean
    cardType: string
    ownerType: string
    acquireStatus: string
  }
  virtualAccount?: {
    accountNumber: string
    bankCode: string
    customerName: string
    dueDate: string
    expired: boolean
    settlementStatus: string
  }
  transfer?: {
    bankCode: string
    settlementStatus: string
  }
  mobilePhone?: {
    carrier: string
    customerMobilePhone: string
    settlementStatus: string
  }
  easyPay?: {
    provider: string
    amount: number
    discountAmount: number
  }
  failure?: {
    code: string
    message: string
  }
}

/**
 * 토스 취소 요청 파라미터
 */
export interface TossCancelParams {
  paymentKey: string
  cancelReason: string
  cancelAmount?: number
  refundReceiveAccount?: {
    bank: string
    accountNumber: string
    holderName: string
  }
}

/**
 * 토스 취소 응답
 */
export interface TossCancelResponse {
  paymentKey: string
  orderId: string
  status: string
  cancels: Array<{
    cancelAmount: number
    cancelReason: string
    taxFreeAmount: number
    taxExemptionAmount: number
    refundableAmount: number
    easyPayDiscountAmount: number
    canceledAt: string
    transactionKey: string
    receiptKey: string
  }>
  totalAmount: number
  balanceAmount: number
  approvedAt: string
  canceledAt: string
}

/**
 * 결제 확인 파라미터
 */
export interface ConfirmPaymentParams {
  paymentKey: string
  orderId: OrderId
  amount: Money
}

/**
 * 결제 취소 파라미터
 */
export interface CancelPaymentParams {
  paymentKey: string
  cancelReason: string
  cancelAmount?: Money
}

/**
 * Payment Gateway 인터페이스
 */
export interface IPaymentGateway {
  /**
   * 결제 확인 (토스 API 호출)
   * @param params 결제 확인 파라미터
   */
  confirmPayment(
    params: ConfirmPaymentParams
  ): Promise<Result<TossConfirmResponse, PaymentGatewayError>>

  /**
   * 결제 취소 (환불)
   * @param params 결제 취소 파라미터
   */
  cancelPayment(
    params: CancelPaymentParams
  ): Promise<Result<TossCancelResponse, PaymentGatewayError>>
}
