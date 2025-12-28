/**
 * Giftshop Application Ports
 */

export type { IGiftExchangeRepository, PaginationOptions } from './IGiftExchangeRepository'
export type {
  IGiftishowGateway,
  SendGifticonRequest,
  SendGifticonResponse,
  GetCouponDetailRequest,
  GetCouponDetailResponse,
  ResendGifticonRequest,
  ResendGifticonResponse,
} from './IGiftishowGateway'
export type {
  IPointServicePort,
  DeductPointsRequest,
  DeductPointsResponse,
  RefundPointsRequest,
  RefundPointsResponse,
  GetBalanceResponse,
} from './IPointServicePort'
export type {
  ISecurityServicePort,
  SecurityCheckRequest,
  SecurityCheckResponse,
} from './ISecurityServicePort'
