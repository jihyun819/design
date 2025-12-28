/**
 * Admin API Tests - Test Data Factories
 *
 * 테스트 데이터 생성을 위한 Factory 함수
 * - 타입 안전한 Mock 데이터 생성
 * - 기본값 제공 + 오버라이드 지원
 */

/**
 * 카테고리 (상품) Mock 데이터 타입
 */
export interface MockCategory {
  id: string
  name: string
  description: string | null
  icon_url: string | null
  display_order: number
  is_active: boolean
  price: number
  discount_price: number | null
  timer_duration_minutes: number
  is_featured: boolean
  created_at: string
  updated_at: string
}

/**
 * 카테고리 Mock 데이터 생성
 */
export const createMockCategory = (overrides?: Partial<MockCategory>): MockCategory => ({
  id: `cat-${Date.now()}`,
  name: '테스트 상품',
  description: '테스트 상품 설명',
  icon_url: null,
  display_order: 0,
  is_active: true,
  price: 50000,
  discount_price: null,
  timer_duration_minutes: 60,
  is_featured: false,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  ...overrides,
})

/**
 * 브랜드-카테고리 매핑 Mock 데이터 타입
 */
export interface MockBrand {
  id: string
  brand_name: string
  brand_code: string | null
  category: string
  is_active: boolean
  created_at: string
  updated_at: string
}

/**
 * 브랜드 Mock 데이터 생성
 */
export const createMockBrand = (overrides?: Partial<MockBrand>): MockBrand => ({
  id: `brand-${Date.now()}`,
  brand_name: '테스트 브랜드',
  brand_code: null,
  category: 'coffee',
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  ...overrides,
})

/**
 * 유효한 브랜드 카테고리 목록
 */
export const VALID_BRAND_CATEGORIES = [
  'coffee',
  'convenience',
  'chicken',
  'pizza',
  'bakery',
  'icecream',
  'restaurant',
  'etc',
] as const

export type BrandCategory = (typeof VALID_BRAND_CATEGORIES)[number]

/**
 * 포인트 사용자 Mock 데이터 타입
 */
export interface MockPointUser {
  id: string
  email: string
  name: string | null
  phone: string | null
  point_balance: number
  created_at: string
}

/**
 * 포인트 사용자 Mock 데이터 생성
 */
export const createMockPointUser = (overrides?: Partial<MockPointUser>): MockPointUser => ({
  id: `user-${Date.now()}`,
  email: 'test@example.com',
  name: '테스트 사용자',
  phone: '010-1234-5678',
  point_balance: 10000,
  created_at: new Date().toISOString(),
  ...overrides,
})

/**
 * 포인트 트랜잭션 Mock 데이터 타입
 */
export interface MockPointTransaction {
  id: string
  user_id: string
  amount: number
  balance_after: number
  transaction_type: string
  description: string
  reference_type: string | null
  reference_id: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

/**
 * 포인트 트랜잭션 Mock 데이터 생성
 */
export const createMockPointTransaction = (
  overrides?: Partial<MockPointTransaction>
): MockPointTransaction => ({
  id: `tx-${Date.now()}`,
  user_id: 'user-123',
  amount: 5000,
  balance_after: 15000,
  transaction_type: 'admin_grant',
  description: '관리자 지급',
  reference_type: null,
  reference_id: null,
  metadata: null,
  created_at: new Date().toISOString(),
  ...overrides,
})

/**
 * 브랜드 동기화 로그 Mock 데이터 타입
 */
export interface MockBrandSyncLog {
  id: string
  sync_type: 'manual' | 'auto'
  brands_synced: number
  brands_updated: number
  status: 'success' | 'partial' | 'failed'
  details: Record<string, unknown>
  created_at: string
}

/**
 * 브랜드 동기화 로그 Mock 데이터 생성
 */
export const createMockBrandSyncLog = (
  overrides?: Partial<MockBrandSyncLog>
): MockBrandSyncLog => ({
  id: `sync-${Date.now()}`,
  sync_type: 'manual',
  brands_synced: 5,
  brands_updated: 0,
  status: 'success',
  details: { newBrands: [], existingCount: 10, errors: [] },
  created_at: new Date().toISOString(),
  ...overrides,
})

/**
 * 프로필 데이터 (조인용)
 */
export interface MockProfile {
  id: string
  name: string | null
  email: string
  phone: string | null
  point_balance: number
}

/**
 * 프로필 Mock 데이터 생성
 */
export const createMockProfile = (overrides?: Partial<MockProfile>): MockProfile => ({
  id: `user-${Date.now()}`,
  name: '테스트 사용자',
  email: 'test@example.com',
  phone: '010-1234-5678',
  point_balance: 10000,
  ...overrides,
})

/**
 * 여러 Mock 데이터 생성 헬퍼
 */
export const createMockList = <T>(factory: (idx: number) => T, count: number): T[] => {
  return Array.from({ length: count }, (_, idx) => factory(idx))
}
