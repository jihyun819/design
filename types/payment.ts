// 결제 관련 타입 정의

export interface PaymentRequest {
  productId: string
  amount: number
  orderName: string
  customerName?: string
  customerEmail?: string
  discountTokenId?: string  // 할인 토큰 ID (레퍼럴 할인 등)
}

export interface PaymentPrepareResponse {
  success: boolean
  orderId: string
  amount: number
  orderName: string
  customerKey: string
  originalAmount?: number      // 할인 전 금액
  discountAmount?: number      // 할인 금액
  discountTokenId?: string     // 적용된 할인 토큰 ID
}

export interface PaymentConfirmRequest {
  orderId: string
  paymentKey: string
  amount: number
}

export interface PaymentConfirmResponse {
  success: boolean
  message?: string
  data?: TossPaymentResponse
}

export interface TossPaymentResponse {
  paymentKey: string
  orderId: string
  status: 'READY' | 'IN_PROGRESS' | 'WAITING_FOR_DEPOSIT' | 'DONE' | 'CANCELED' | 'PARTIAL_CANCELED' | 'ABORTED' | 'EXPIRED'
  totalAmount: number
  balanceAmount: number
  suppliedAmount: number
  vat: number
  method: string
  approvedAt?: string
  requestedAt: string
  receipt?: {
    url: string
  }
  checkout?: {
    url: string
  }
  card?: {
    company: string
    number: string
    installmentPlanMonths: number
    approveNo: string
    useCardPoint: boolean
    cardType: string
    ownerType: string
    acquireStatus: string
    isInterestFree: boolean
    interestPayer: string
  }
  virtualAccount?: {
    accountType: string
    accountNumber: string
    bankCode: string
    customerName: string
    dueDate: string
    refundStatus: string
    expired: boolean
    settlementStatus: string
  }
  transfer?: {
    bankCode: string
    settlementStatus: string
  }
  mobilePhone?: {
    customerMobilePhone: string
    settlementStatus: string
    receiptUrl: string
  }
  giftCertificate?: {
    approveNo: string
    settlementStatus: string
  }
  cashReceipt?: {
    type: string
    receiptKey: string
    issueNumber: string
    receiptUrl: string
    amount: number
    taxFreeAmount: number
  }
  cancels?: Array<{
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
  secret?: string
  type: string
  easyPay?: {
    provider: string
    amount: number
    discountAmount: number
  }
  country: string
  failure?: {
    code: string
    message: string
  }
  isPartialCancelable: boolean
  currency: string
  metadata?: Record<string, string>
}
