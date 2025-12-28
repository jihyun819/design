/**
 * GiftishowApiGateway
 *
 * 기프티쇼 API를 호출하는 Gateway 구현
 * 실제 API 호출은 서버 사이드 API 라우트를 통해 수행
 */

import { Result } from '@/shared/result'
import { GiftishowApiError } from '@/domain/giftshop'
import {
  IGiftishowGateway,
  SendGifticonRequest,
  SendGifticonResponse,
  GetCouponDetailRequest,
  GetCouponDetailResponse,
  ResendGifticonRequest,
  ResendGifticonResponse,
} from '@/application/giftshop/ports/IGiftishowGateway'

/**
 * API 응답 타입
 */
interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  errorCode?: string
}

/**
 * Giftishow API Gateway 구현
 */
export class GiftishowApiGateway implements IGiftishowGateway {
  private readonly baseUrl: string

  constructor(baseUrl: string = '/api/giftshop') {
    this.baseUrl = baseUrl
  }

  /**
   * 기프티콘 발송
   */
  async sendGifticon(
    request: SendGifticonRequest
  ): Promise<Result<SendGifticonResponse, GiftishowApiError>> {
    try {
      const response = await fetch(`${this.baseUrl}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        return Result.err(
          new GiftishowApiError(`HTTP Error: ${response.status}`, String(response.status))
        )
      }

      const json = (await response.json()) as ApiResponse<SendGifticonResponse>

      if (!json.success) {
        return Result.err(
          new GiftishowApiError(json.error || '기프티콘 발송 실패', json.errorCode)
        )
      }

      return Result.ok(json.data!)
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return Result.err(GiftishowApiError.timeout())
        }
        return Result.err(GiftishowApiError.fromError(error, '기프티콘 발송'))
      }
      return Result.err(GiftishowApiError.networkError())
    }
  }

  /**
   * 쿠폰 상세 정보 조회
   */
  async getCouponDetail(
    request: GetCouponDetailRequest
  ): Promise<Result<GetCouponDetailResponse, GiftishowApiError>> {
    try {
      const response = await fetch(`${this.baseUrl}/coupon/${request.trId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!response.ok) {
        return Result.err(
          new GiftishowApiError(`HTTP Error: ${response.status}`, String(response.status))
        )
      }

      const json = (await response.json()) as ApiResponse<GetCouponDetailResponse>

      if (!json.success) {
        return Result.err(
          new GiftishowApiError(json.error || '쿠폰 조회 실패', json.errorCode)
        )
      }

      return Result.ok(json.data!)
    } catch (error) {
      if (error instanceof Error) {
        return Result.err(GiftishowApiError.fromError(error, '쿠폰 조회'))
      }
      return Result.err(GiftishowApiError.networkError())
    }
  }

  /**
   * 기프티콘 재발송
   */
  async resendGifticon(
    request: ResendGifticonRequest
  ): Promise<Result<ResendGifticonResponse, GiftishowApiError>> {
    try {
      const response = await fetch(`${this.baseUrl}/resend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        return Result.err(
          new GiftishowApiError(`HTTP Error: ${response.status}`, String(response.status))
        )
      }

      const json = (await response.json()) as ApiResponse<ResendGifticonResponse>

      if (!json.success) {
        return Result.err(
          new GiftishowApiError(json.error || '기프티콘 재발송 실패', json.errorCode)
        )
      }

      return Result.ok(json.data!)
    } catch (error) {
      if (error instanceof Error) {
        return Result.err(GiftishowApiError.fromError(error, '기프티콘 재발송'))
      }
      return Result.err(GiftishowApiError.networkError())
    }
  }
}
