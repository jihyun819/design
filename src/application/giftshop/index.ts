/**
 * Giftshop Application Layer
 */

// Ports
export type {
  IGiftExchangeRepository,
  PaginationOptions,
} from './ports/IGiftExchangeRepository'

export type {
  IGiftishowGateway,
  SendGifticonRequest,
  SendGifticonResponse,
  GetCouponDetailRequest,
  GetCouponDetailResponse,
  ResendGifticonRequest,
  ResendGifticonResponse,
} from './ports/IGiftishowGateway'

export type {
  IPointServicePort,
  DeductPointsRequest,
  DeductPointsResponse,
  RefundPointsRequest,
  RefundPointsResponse,
  GetBalanceResponse,
} from './ports/IPointServicePort'

export type {
  ISecurityServicePort,
  SecurityCheckRequest,
  SecurityCheckResponse,
} from './ports/ISecurityServicePort'

// Use Cases
export {
  ExchangeGiftconUseCase,
  type ExchangeGiftconInput,
  type ExchangeGiftconOutput,
} from './usecases/ExchangeGiftconUseCase'

export {
  GetExchangeHistoryUseCase,
  type GetExchangeHistoryInput,
  type GetExchangeHistoryOutput,
  type ExchangeHistoryDTO,
} from './usecases/GetExchangeHistoryUseCase'

export {
  ResendGiftconUseCase,
  type ResendGiftconInput,
  type ResendGiftconOutput,
} from './usecases/ResendGiftconUseCase'
