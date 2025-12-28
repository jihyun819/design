/**
 * Brand Category Mapping Types
 *
 * 브랜드-카테고리 매핑 관련 타입 정의
 */

import { GiftCategory } from './giftshop'

// 브랜드-카테고리 매핑 (DB row)
export interface BrandCategoryMapping {
  id: string
  brand_name: string
  brand_code: string | null
  category: GiftCategory
  is_active: boolean
  created_at: string
  updated_at: string
}

// 브랜드 매핑 폼 데이터
export interface BrandMappingFormData {
  brand_name: string
  brand_code?: string
  category: GiftCategory
  is_active?: boolean
}

// 동기화 로그
export interface BrandSyncLog {
  id: string
  sync_type: 'manual' | 'scheduled'
  brands_synced: number
  brands_updated: number
  status: 'success' | 'partial' | 'failed'
  details: {
    newBrands?: string[]
    existingCount?: number
    errors?: string[]
  }
  created_at: string
}

// 카테고리별 통계
export interface CategoryStats {
  coffee: number
  convenience: number
  chicken: number
  pizza: number
  bakery: number
  icecream: number
  restaurant: number
  etc: number
}