/**
 * Giftishow API Client (Railway Proxy)
 *
 * 기프티쇼 API를 Railway 백엔드를 통해 호출
 * - IP 화이트리스트 문제 해결 (Railway + Fixie 프록시)
 * - API 키 서버 측에서만 관리 (보안 강화)
 *
 * Railway API 엔드포인트:
 * - GET /api/giftishow/products - 상품 목록
 * - GET /api/giftishow/brands - 브랜드 목록
 * - GET /api/giftishow/balance - 잔액 조회
 * - POST /api/giftishow/send - 기프티콘 발송
 * - POST /api/giftishow/resend - 재전송
 * - POST /api/giftishow/cancel - 취소
 * - GET /api/giftishow/coupon/:tr_id - 쿠폰 상세
 */

// Railway 백엔드 URL (환경변수에서 가져옴)
const RAILWAY_API_URL = process.env.NEXT_PUBLIC_FASTAPI_URL || process.env.FASTAPI_URL || 'http://localhost:8000'

// Internal API Key (프론트엔드 ↔ 백엔드 인증용)
const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY || ''

/**
 * 메시지 발송 타입 (gubun 파라미터)
 * - Y: 핀번호 수신 (SMS)
 * - N: MMS 발송
 */
export type GiftishowSendType = 'Y' | 'N'

/**
 * Railway API 공통 요청 함수
 *
 * 민감한 엔드포인트는 x-api-key 헤더가 필요합니다.
 */
async function railwayRequest<T>(
  endpoint: string,
  options?: RequestInit & { requiresAuth?: boolean }
): Promise<{ success: boolean; data?: T; error?: string; errorCode?: string }> {
  try {
    const url = `${RAILWAY_API_URL}/api/giftishow${endpoint}`

    console.log(`[Giftishow] Calling Railway API: ${endpoint}`)

    // 인증이 필요한 엔드포인트에 API 키 추가
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options?.headers as Record<string, string>) || {}),
    }

    if (options?.requiresAuth && INTERNAL_API_KEY) {
      headers['x-api-key'] = INTERNAL_API_KEY
    }

    const response = await fetch(url, {
      ...options,
      headers,
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.detail?.error || data.error || 'API 요청 실패',
        errorCode: data.detail?.error_code || data.error_code,
      }
    }

    return { success: true, data }
  } catch (error) {
    console.error('[Giftishow] Railway API error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * 상품 목록 조회
 * API CODE: 0101
 */
export interface GiftishowProduct {
  goodsNo: number
  goodsCode: string
  goodsName: string
  brandCode: string
  brandName: string
  goodsImgB: string
  goodsImgS: string
  realPrice: number
  salePrice: number
  discountPrice: number
  goodsComName: string
  goodsStateCd: string
}

export async function getGiftishowProducts(
  page: number = 1,
  size: number = 100
): Promise<{
  success: boolean
  products?: GiftishowProduct[]
  totalCount?: number
  error?: string
}> {
  const result = await railwayRequest<{
    success: boolean
    products: Array<{
      goods_no: number
      goods_code: string
      goods_name: string
      brand_code: string
      brand_name: string
      goods_img_b: string
      goods_img_s: string
      real_price: number
      sale_price: number
      discount_price: number
      goods_com_name?: string
      goods_state_cd?: string
    }>
    total_count: number
  }>(`/products?page=${page}&size=${size}`)

  if (!result.success || !result.data) {
    return { success: false, error: result.error }
  }

  // snake_case -> camelCase 변환
  return {
    success: true,
    products: result.data.products.map((p) => ({
      goodsNo: p.goods_no,
      goodsCode: p.goods_code,
      goodsName: p.goods_name,
      brandCode: p.brand_code,
      brandName: p.brand_name,
      goodsImgB: p.goods_img_b,
      goodsImgS: p.goods_img_s,
      realPrice: p.real_price,
      salePrice: p.sale_price,
      discountPrice: p.discount_price,
      goodsComName: p.goods_com_name || '',
      goodsStateCd: p.goods_state_cd || '',
    })),
    totalCount: result.data.total_count,
  }
}

/**
 * 쿠폰(기프티콘) 발송
 * API CODE: 0204
 */
export interface GiftishowSendRequest {
  goodsCode: string
  phoneNum: string
  callback?: string       // 발신번호 (선택)
  mmsMsg?: string         // MMS 메시지
  mmsTitle?: string       // MMS 제목
  templateId?: string     // 카드 아이디 (template_id)
  orderId?: string        // 주문번호 (선택)
  sendType?: GiftishowSendType  // Y: 핀수신, N: MMS (기본: N)
}

export interface GiftishowSendResponse {
  success: boolean
  data?: {
    orderNo: string       // 주문번호
    pinNo?: string        // 쿠폰번호 (gubun='Y'일 때만)
  }
  error?: string
  trId?: string           // 거래 ID
}

export async function exchangeGiftishow(
  request: GiftishowSendRequest
): Promise<GiftishowSendResponse> {
  const result = await railwayRequest<{
    success: boolean
    tr_id: string
    order_no?: string
    pin_no?: string
  }>('/send', {
    method: 'POST',
    requiresAuth: true,
    body: JSON.stringify({
      goods_code: request.goodsCode,
      phone_num: request.phoneNum,
      mms_msg: request.mmsMsg,
      mms_title: request.mmsTitle,
      order_id: request.orderId,
      send_type: request.sendType || 'N',
    }),
  })

  if (!result.success || !result.data) {
    return {
      success: false,
      error: result.error,
      trId: result.data?.tr_id,
    }
  }

  return {
    success: true,
    data: {
      orderNo: result.data.order_no || '',
      pinNo: result.data.pin_no,
    },
    trId: result.data.tr_id,
  }
}

/**
 * 쿠폰 상세 정보 조회
 * API CODE: 0201
 */
export async function getCouponDetail(trId: string): Promise<{
  success: boolean
  coupon?: {
    trId: string
    orderNo?: string
    goodsCode?: string
    goodsName?: string
    phoneNo?: string
    pinNo?: string
    expireDate?: string
    status?: string
  }
  error?: string
}> {
  const result = await railwayRequest<{
    success: boolean
    coupon: {
      tr_id: string
      order_no?: string
      goods_code?: string
      goods_name?: string
      phone_no?: string
      pin_no?: string
      expire_date?: string
      status?: string
    }
  }>(`/coupon/${trId}`, { requiresAuth: true })

  if (!result.success || !result.data) {
    return { success: false, error: result.error }
  }

  const c = result.data.coupon
  return {
    success: true,
    coupon: {
      trId: c.tr_id,
      orderNo: c.order_no,
      goodsCode: c.goods_code,
      goodsName: c.goods_name,
      phoneNo: c.phone_no,
      pinNo: c.pin_no,
      expireDate: c.expire_date,
      status: c.status,
    },
  }
}

/**
 * 쿠폰 취소
 * API CODE: 0202
 */
export async function cancelGiftishowCoupon(trId: string): Promise<{
  success: boolean
  error?: string
}> {
  const result = await railwayRequest<{ success: boolean }>('/cancel', {
    method: 'POST',
    requiresAuth: true,
    body: JSON.stringify({ tr_id: trId }),
  })

  return {
    success: result.success,
    error: result.error,
  }
}

/**
 * 쿠폰 재전송
 * API CODE: 0203
 */
export async function resendGiftishowCoupon(
  trId: string,
  smsFlag: boolean = false
): Promise<{
  success: boolean
  error?: string
}> {
  const result = await railwayRequest<{ success: boolean }>('/resend', {
    method: 'POST',
    requiresAuth: true,
    body: JSON.stringify({
      tr_id: trId,
      sms_flag: smsFlag,
    }),
  })

  return {
    success: result.success,
    error: result.error,
  }
}

/**
 * 비즈머니 잔액 조회
 * API CODE: 0301
 */
export async function getGiftishowBalance(): Promise<{
  success: boolean
  balance?: number
  error?: string
}> {
  const result = await railwayRequest<{
    success: boolean
    balance: number
  }>('/balance', { requiresAuth: true })

  if (!result.success || !result.data) {
    return { success: false, error: result.error }
  }

  return {
    success: true,
    balance: result.data.balance,
  }
}

/**
 * 브랜드 목록 조회
 * API CODE: 0102
 */
export async function getGiftishowBrands(): Promise<{
  success: boolean
  brands?: Array<{
    brandCode: string
    brandName: string
    brandImg?: string
  }>
  error?: string
}> {
  const result = await railwayRequest<{
    success: boolean
    brands: Array<{
      brand_code: string
      brand_name: string
      brand_img?: string
    }>
  }>('/brands')

  if (!result.success || !result.data) {
    return { success: false, error: result.error }
  }

  return {
    success: true,
    brands: result.data.brands.map((b) => ({
      brandCode: b.brand_code,
      brandName: b.brand_name,
      brandImg: b.brand_img,
    })),
  }
}

/**
 * 현재 환경 정보 조회 (디버깅용)
 */
export function getGiftishowConfig() {
  return {
    env: process.env.NODE_ENV,
    railwayUrl: RAILWAY_API_URL,
    note: 'API keys are managed server-side only (Railway backend)',
  }
}

/**
 * API 상태 확인 (디버깅용)
 */
export async function getGiftishowStatus(): Promise<{
  success: boolean
  config?: {
    configured: boolean
    fixie_enabled: boolean
  }
  error?: string
}> {
  const result = await railwayRequest<{
    success: boolean
    config: {
      configured: boolean
      auth_code?: string
      user_id?: string
      callback?: string
      card_id?: string
      fixie_enabled: boolean
    }
  }>('/status', { requiresAuth: true })

  if (!result.success || !result.data) {
    return { success: false, error: result.error }
  }

  return {
    success: true,
    config: {
      configured: result.data.config.configured,
      fixie_enabled: result.data.config.fixie_enabled,
    },
  }
}
