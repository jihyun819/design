/**
 * TossPayments SDK 타입 정의
 * @tosspayments/tosspayments-sdk에 대한 타입 보완
 */

// 결제 수단 정보
export interface PaymentMethod {
  code: string
  cardInfo?: {
    issuerCode: string
    acquirerCode: string
    number: string
    installmentPlanMonths: number
    isInterestFree: boolean
  }
  easyPay?: {
    provider: string
  }
  virtualAccount?: {
    accountNumber: string
    bankCode: string
    dueDate: string
  }
  transfer?: {
    bankCode: string
  }
}

// 결제 위젯 인스턴스
export interface TossPaymentWidgets {
  setAmount(params: { currency: string; value: number }): Promise<void>
  renderPaymentMethods(params: {
    selector: string
    variantKey?: string
  }): Promise<PaymentMethodsWidget>
  requestPayment(params: {
    orderId: string
    orderName: string
    successUrl: string
    failUrl: string
    customerEmail?: string
    customerName?: string
    customerMobilePhone?: string
  }): Promise<void>
}

// 결제 수단 위젯 인스턴스
export interface PaymentMethodsWidget {
  getSelectedPaymentMethod(): Promise<PaymentMethod | null>
  updateAmount(amount: number): Promise<void>
}

// TossPayments 인스턴스
export interface TossPaymentsInstance {
  widgets(params: { customerKey: string }): TossPaymentWidgets
}

// 모듈 확장
declare module '@tosspayments/tosspayments-sdk' {
  export function loadTossPayments(clientKey: string): Promise<TossPaymentsInstance>
}
