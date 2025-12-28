/**
 * 상품 클릭 추적 유틸리티
 *
 * 쿠팡 파트너스 상품 클릭을 추적하고 로깅합니다.
 */

export type ClickSource = 'report' | 'lucky_shop' | 'blog' | 'other'

export interface ProductClickData {
  product_id: string
  product_name?: string
  product_price?: number
  ohaeng_match?: string
  source: ClickSource
  source_id?: string // report_id, blog_id 등
  affiliate_url?: string
}

// 브라우저 세션 ID (비로그인 사용자 추적용)
let sessionId: string | null = null

function getSessionId(): string {
  if (typeof window === 'undefined') return ''

  if (!sessionId) {
    // 기존 세션 ID 확인
    sessionId = sessionStorage.getItem('_luckyverry_session')

    if (!sessionId) {
      // 새 세션 ID 생성
      sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
      sessionStorage.setItem('_luckyverry_session', sessionId)
    }
  }

  return sessionId
}

/**
 * 상품 클릭 추적
 *
 * 클릭 이벤트를 서버에 전송한 후 affiliate URL로 이동합니다.
 *
 * @param data 클릭 데이터
 * @param openInNewTab 새 탭에서 열기 (기본: true)
 */
export async function trackProductClick(
  data: ProductClickData,
  openInNewTab: boolean = true
): Promise<void> {
  const sessionId = getSessionId()

  // 비동기로 추적 (사용자 경험에 영향 없이)
  fetch('/api/product-clicks', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...data,
      session_id: sessionId,
    }),
  }).catch((error) => {
    // 실패해도 무시 (사용자 경험 우선)
    console.warn('Click tracking failed:', error)
  })

  // affiliate URL로 이동
  if (data.affiliate_url) {
    if (openInNewTab) {
      window.open(data.affiliate_url, '_blank', 'noopener,noreferrer')
    } else {
      window.location.href = data.affiliate_url
    }
  }
}

/**
 * 상품 클릭 핸들러 생성
 *
 * React 컴포넌트에서 사용할 수 있는 클릭 핸들러를 생성합니다.
 *
 * @example
 * ```tsx
 * const handleClick = createClickHandler({
 *   product_id: '12345',
 *   product_name: '건강식품',
 *   source: 'report',
 *   source_id: reportId,
 *   affiliate_url: 'https://link.coupang.com/...',
 * })
 *
 * <button onClick={handleClick}>구매하기</button>
 * ```
 */
export function createClickHandler(
  data: ProductClickData,
  openInNewTab: boolean = true
) {
  return (e: React.MouseEvent) => {
    e.preventDefault()
    trackProductClick(data, openInNewTab)
  }
}
