/**
 * DI Container Tokens
 *
 * 의존성 주입을 위한 심볼 토큰 정의
 * tsyringe에서 인터페이스를 기반으로 구현체를 주입할 때 사용
 */

export const TOKENS = {
  // ============================================
  // Repositories
  // ============================================
  PointRepository: Symbol('PointRepository'),
  PaymentRepository: Symbol('PaymentRepository'),
  InternalReviewRepository: Symbol('InternalReviewRepository'),
  ExternalReviewRepository: Symbol('ExternalReviewRepository'),
  UserRepository: Symbol('UserRepository'),
  ReportRepository: Symbol('ReportRepository'),
  GiftExchangeRepository: Symbol('GiftExchangeRepository'),

  // ============================================
  // Unit of Work
  // ============================================
  UnitOfWork: Symbol('UnitOfWork'),

  // ============================================
  // External Services (Ports)
  // ============================================
  PaymentGateway: Symbol('PaymentGateway'),
  PaymentWidgetGateway: Symbol('PaymentWidgetGateway'),
  NotificationService: Symbol('NotificationService'),
  GiftishowClient: Symbol('GiftishowClient'),
  GiftishowGateway: Symbol('GiftishowGateway'),
  SmsService: Symbol('SmsService'),
  AuthService: Symbol('AuthService'),
  PointServicePort: Symbol('PointServicePort'),
  SecurityServicePort: Symbol('SecurityServicePort'),

  // ============================================
  // Use Cases - Point
  // ============================================
  GetPointBalanceUseCase: Symbol('GetPointBalanceUseCase'),
  GrantPointsUseCase: Symbol('GrantPointsUseCase'),
  DeductPointsUseCase: Symbol('DeductPointsUseCase'),
  ExchangeGiftUseCase: Symbol('ExchangeGiftUseCase'),

  // ============================================
  // Use Cases - Payment
  // ============================================
  PreparePaymentUseCase: Symbol('PreparePaymentUseCase'),
  ConfirmPaymentUseCase: Symbol('ConfirmPaymentUseCase'),
  RefundPaymentUseCase: Symbol('RefundPaymentUseCase'),
  InitializeWidgetUseCase: Symbol('InitializeWidgetUseCase'),
  RequestPaymentUseCase: Symbol('RequestPaymentUseCase'),

  // ============================================
  // Use Cases - Giftshop
  // ============================================
  ExchangeGiftconUseCase: Symbol('ExchangeGiftconUseCase'),
  GetExchangeHistoryUseCase: Symbol('GetExchangeHistoryUseCase'),
  ResendGiftconUseCase: Symbol('ResendGiftconUseCase'),

  // ============================================
  // Use Cases - Review
  // ============================================
  SubmitInternalReviewUseCase: Symbol('SubmitInternalReviewUseCase'),
  SubmitExternalReviewUseCase: Symbol('SubmitExternalReviewUseCase'),
  ApproveExternalReviewUseCase: Symbol('ApproveExternalReviewUseCase'),
  RejectExternalReviewUseCase: Symbol('RejectExternalReviewUseCase'),

  // ============================================
  // Infrastructure Services
  // ============================================
  SupabaseClient: Symbol('SupabaseClient'),
  HttpClient: Symbol('HttpClient'),
  Logger: Symbol('Logger'),
} as const

/**
 * 토큰 타입 (자동완성 지원)
 */
export type TokenKey = keyof typeof TOKENS
export type Token = (typeof TOKENS)[TokenKey]
