/**
 * Giftishow Gateway Interface
 *
 * 기프티쇼 외부 API와의 통신을 추상화하는 포트
 */

import { Result } from '@/shared/result'
import { GiftishowApiError } from '@/domain/giftshop'

/**
 * 기프티콘 발송 요청
 */
export interface SendGifticonRequest {
  goodsCode: string
  phoneNumber: string
  orderNo: string // 주문 번호 (중복 방지용)
}

/**
 * 기프티콘 발송 응답
 */
export interface SendGifticonResponse {
  success: boolean
  trId: string // 거래 ID
  orderNo: string
  pinNo?: string // PIN 번호 (바코드형 상품)
  couponNo?: string // 쿠폰 번호
  expiryDate?: string // 유효기간
}

/**
 * 쿠폰 상세 정보 요청
 */
export interface GetCouponDetailRequest {
  trId: string
}

/**
 * 쿠폰 상세 정보 응답
 */
export interface GetCouponDetailResponse {
  trId: string
  orderNo: string
  status: 'valid' | 'used' | 'expired' | 'cancelled'
  pinNo?: string
  couponNo?: string
  expiryDate?: string
  usedAt?: string
}

/**
 * 기프티콘 재발송 요청
 */
export interface ResendGifticonRequest {
  trId: string
  phoneNumber: string
}

/**
 * 기프티콘 재발송 응답
 */
export interface ResendGifticonResponse {
  success: boolean
  trId: string
}

/**
 * Giftishow Gateway 인터페이스
 */
export interface IGiftishowGateway {
  /**
   * 기프티콘 발송
   * @param request 발송 요청 정보
   */
  sendGifticon(
    request: SendGifticonRequest
  ): Promise<Result<SendGifticonResponse, GiftishowApiError>>

  /**
   * 쿠폰 상세 정보 조회
   * @param request 조회 요청 정보
   */
  getCouponDetail(
    request: GetCouponDetailRequest
  ): Promise<Result<GetCouponDetailResponse, GiftishowApiError>>

  /**
   * 기프티콘 재발송
   * @param request 재발송 요청 정보
   */
  resendGifticon(
    request: ResendGifticonRequest
  ): Promise<Result<ResendGifticonResponse, GiftishowApiError>>
}
