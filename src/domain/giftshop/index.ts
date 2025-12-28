/**
 * Giftshop Domain
 */

// Value Objects
export {
  ExchangeId,
  ExchangeStatus,
  ExchangeStatusValue,
  PointCost,
  GoodsCode,
} from './value-objects'

// Entities
export {
  GiftExchange,
  type CreateGiftExchangeProps,
  type GiftExchangeRow,
  type GiftishowResponse,
} from './entities'

// Errors
export {
  ExchangeNotFoundError,
  InsufficientPointsError,
  SecurityBlockedError,
  InvalidStatusTransitionError,
  GiftishowApiError,
} from './errors'
