/**
 * Giftshop 테스트 유틸리티
 */

import type {
  GiftProduct,
  GiftshopFilterState,
  ExchangeHistoryItem,
  ExchangeStatus,
} from '@/types/giftshop'

/**
 * Mock 상품 생성
 */
export function createMockProduct(overrides?: Partial<GiftProduct>): GiftProduct {
  return {
    goodsNo: 1,
    goodsCode: 'GOODS001',
    goodsImgB: 'https://example.com/image.jpg',
    goodsComName: '스타벅스',
    goodsName: '아메리카노 Tall',
    salePrice: 4500,
    pointCost: 5000,
    realPrice: 4500,
    categoryName: '커피',
    ...overrides,
  }
}

/**
 * Mock 필터 상태 생성
 */
export function createMockFilters(
  overrides?: Partial<GiftshopFilterState>
): GiftshopFilterState {
  return {
    searchQuery: '',
    category: 'all',
    priceRange: 'all',
    sortBy: 'popular',
    ...overrides,
  }
}

/**
 * Mock 교환 내역 생성
 */
export function createMockExchangeHistory(
  overrides?: Partial<ExchangeHistoryItem>
): ExchangeHistoryItem {
  return {
    id: 'ex-001',
    userId: 'user-001',
    goodsCode: 'GOODS001',
    goodsName: '아메리카노 Tall',
    goodsImgB: 'https://example.com/image.jpg',
    goodsComName: '스타벅스',
    pointCost: 5000,
    phoneNumber: '01012345678',
    status: 'completed',
    giftishowTrNo: 'TR123456',
    createdAt: '2024-01-15T10:30:00Z',
    completedAt: '2024-01-15T10:31:00Z',
    ...overrides,
  }
}

/**
 * 여러 상품 생성
 */
export function createMockProducts(count: number): GiftProduct[] {
  return Array.from({ length: count }, (_, i) =>
    createMockProduct({
      goodsNo: i + 1,
      goodsCode: `GOODS${String(i + 1).padStart(3, '0')}`,
      goodsName: `테스트 상품 ${i + 1}`,
      salePrice: 1000 * (i + 1),
      pointCost: 1500 * (i + 1),
    })
  )
}

/**
 * 여러 교환 내역 생성
 */
export function createMockExchangeHistories(
  count: number,
  statuses?: ExchangeStatus[]
): ExchangeHistoryItem[] {
  return Array.from({ length: count }, (_, i) =>
    createMockExchangeHistory({
      id: `ex-${String(i + 1).padStart(3, '0')}`,
      goodsCode: `GOODS${String(i + 1).padStart(3, '0')}`,
      goodsName: `테스트 상품 ${i + 1}`,
      status: statuses ? statuses[i % statuses.length] : 'completed',
      createdAt: new Date(Date.now() - i * 86400000).toISOString(),
    })
  )
}
