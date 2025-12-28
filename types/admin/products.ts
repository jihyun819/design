/**
 * Products Types
 *
 * 상품 카테고리 관련 타입
 *
 * NOTE: DB 구조 단순화로 products 테이블이 product_categories로 통합됨 (2025-12-15)
 * - 기존 products + product_category_mapping 구조 제거
 * - product_categories가 가격 정보를 직접 포함
 * - 카테고리 = 상품 (1:1 관계)
 */

/**
 * 섹션 타입 - 백엔드 보고서 생성에 사용
 */
export type SectionType = 'basic' | 'wealth' | 'career' | 'health' | 'love' | 'yearly'

/**
 * 랜딩 페이지 콘텐츠 구조
 */
export interface LandingContent {
  hero?: {
    title?: string
    subtitle?: string
    description?: string
    images?: string[]
  }
  features?: string[]
  pricing_description?: string
  sample_preview?: {
    title?: string
    sections?: string[]
  }
  faq?: Array<{ question: string; answer: string }>
}

/**
 * 상품 카테고리 (상품 정보 포함)
 *
 * 이 타입이 곧 "상품"입니다.
 * - 2026년 신년운세, 재물운, 애정운 등이 각각 하나의 카테고리(상품)
 */
export interface ProductCategory {
  id: string
  name: string
  slug: string | null
  description?: string | null
  year?: number | null
  price: number
  discount_price?: number | null
  landing_content?: LandingContent | null
  icon_url?: string | null
  display_order: number
  is_active: boolean
  section_type?: SectionType | null // 백엔드 보고서 생성에 사용
  created_at: string
  updated_at: string
}

/**
 * 카테고리 생성/수정 폼 데이터
 */
export interface ProductCategoryFormData {
  name: string
  slug?: string | null
  description?: string | null
  year?: number | null
  price?: number
  discount_price?: number | null
  landing_content?: LandingContent | null
  icon_url?: string | null
  display_order?: number
  is_active?: boolean
  section_type?: SectionType | null
}
