'use client'

import { useState, useMemo, useCallback } from 'react'
import type { ShopProduct } from './useProductList'

// ============================================================================
// Types
// ============================================================================

export type OhaengType = '목' | '화' | '토' | '금' | '수'

export interface OhaengStats {
  목: number
  화: number
  토: number
  금: number
  수: number
}

export interface FilterState {
  searchQuery: string
  ohaengFilter: string
  ageFilter: string
  showInactive: boolean
}

export interface UseProductFiltersOptions {
  /** 상품 목록 */
  products: ShopProduct[]
}

export interface UseProductFiltersReturn {
  /** 필터링된 상품 목록 */
  filteredProducts: ShopProduct[]
  /** 오행별 통계 (활성 상품만) */
  ohaengStats: OhaengStats
  /** 필터 상태 */
  filters: FilterState
  /** 검색어 설정 */
  setSearchQuery: (query: string) => void
  /** 오행 필터 설정 */
  setOhaengFilter: (ohaeng: string | null) => void
  /** 나이대 필터 설정 */
  setAgeFilter: (age: string | null) => void
  /** 비활성 포함 토글 */
  setShowInactive: (show: boolean) => void
  /** 필터 초기화 */
  resetFilters: () => void
}

// ============================================================================
// Constants
// ============================================================================

const INITIAL_FILTERS: FilterState = {
  searchQuery: '',
  ohaengFilter: 'all',
  ageFilter: 'all',
  showInactive: false,
}

const INITIAL_STATS: OhaengStats = {
  목: 0,
  화: 0,
  토: 0,
  금: 0,
  수: 0,
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 상품 필터링 및 통계 훅
 *
 * 검색, 오행, 나이대 필터링과 오행별 통계를 제공합니다.
 *
 * @example
 * ```tsx
 * const {
 *   filteredProducts,
 *   ohaengStats,
 *   filters,
 *   setSearchQuery,
 *   setOhaengFilter,
 * } = useProductFilters({ products })
 * ```
 */
export function useProductFilters(
  options: UseProductFiltersOptions
): UseProductFiltersReturn {
  const { products } = options

  const [searchQuery, setSearchQuery] = useState(INITIAL_FILTERS.searchQuery)
  const [ohaengFilter, setOhaengFilter] = useState(INITIAL_FILTERS.ohaengFilter)
  const [ageFilter, setAgeFilter] = useState(INITIAL_FILTERS.ageFilter)
  const [showInactive, setShowInactive] = useState(INITIAL_FILTERS.showInactive)

  // 필터링된 상품 목록
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // 검색 필터
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        if (
          !product.product_name.toLowerCase().includes(query) &&
          !product.product_id.toLowerCase().includes(query)
        ) {
          return false
        }
      }
      // 오행 필터
      if (ohaengFilter !== 'all' && product.ohaeng !== ohaengFilter) {
        return false
      }
      // 나이대 필터
      if (ageFilter !== 'all' && product.age_group !== ageFilter) {
        return false
      }
      // 비활성화 필터
      if (!showInactive && !product.is_active) {
        return false
      }
      return true
    })
  }, [products, searchQuery, ohaengFilter, ageFilter, showInactive])

  // 오행별 통계 (활성 상품만)
  const ohaengStats = useMemo(() => {
    const stats = { ...INITIAL_STATS }
    products.forEach((product) => {
      if (product.is_active) {
        const ohaeng = product.ohaeng as OhaengType
        if (ohaeng in stats) {
          stats[ohaeng] += 1
        }
      }
    })
    return stats
  }, [products])

  const resetFilters = useCallback(() => {
    setSearchQuery(INITIAL_FILTERS.searchQuery)
    setOhaengFilter(INITIAL_FILTERS.ohaengFilter)
    setAgeFilter(INITIAL_FILTERS.ageFilter)
    setShowInactive(INITIAL_FILTERS.showInactive)
  }, [])

  // Select 컴포넌트의 null 값 처리를 위한 래퍼
  const handleSetOhaengFilter = useCallback((value: string | null) => {
    setOhaengFilter(value ?? 'all')
  }, [])

  const handleSetAgeFilter = useCallback((value: string | null) => {
    setAgeFilter(value ?? 'all')
  }, [])

  return {
    filteredProducts,
    ohaengStats,
    filters: {
      searchQuery,
      ohaengFilter,
      ageFilter,
      showInactive,
    },
    setSearchQuery,
    setOhaengFilter: handleSetOhaengFilter,
    setAgeFilter: handleSetAgeFilter,
    setShowInactive,
    resetFilters,
  }
}
