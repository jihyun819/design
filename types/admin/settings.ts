/**
 * Settings Types
 *
 * 관리자 설정 관련 타입
 */

export interface AdminSettings {
  id: string
  key: string
  value: string | number | boolean
  category: 'timer' | 'notification' | 'general'  // 'pricing' 제거 - 상품 관리로 통합
  description?: string
  updated_at: string
}

// PricingSettings 삭제됨 - 이제 product_categories의 상품 가격을 직접 사용
// 관련 코드: app/page.tsx의 ProductPricing 타입, 관리자 상품 관리 참고
