'use client'

import { useState, useMemo, useCallback } from 'react'
import type { LuckyShopProduct, Ohaeng, AgeGroup } from '@/types/lucky-shop'

// ============================================================================
// Types
// ============================================================================

/** 뷰 모드 타입 */
export type ViewMode = 'default' | 'hotdeal' | 'trending'

export interface UseProductFilterOptions {
  /** 필터링할 상품 목록 */
  products: LuckyShopProduct[]
}

export interface UseProductFilterReturn {
  /** 선택된 오행 */
  selectedOhaeng: Ohaeng | 'all'
  /** 선택된 나이대 */
  selectedAgeGroup: AgeGroup
  /** 현재 뷰 모드 */
  viewMode: ViewMode
  /** 필터링된 상품 목록 */
  filteredProducts: LuckyShopProduct[]
  /** 핫딜 상품 (상위 4개) */
  hotDealProducts: LuckyShopProduct[]
  /** 트렌드 상품 (점수순 상위 4개) */
  trendingProducts: LuckyShopProduct[]
  /** 필터 활성화 여부 */
  hasActiveFilters: boolean
  /** 오행 선택 */
  setSelectedOhaeng: (ohaeng: Ohaeng | 'all') => void
  /** 나이대 선택 */
  setSelectedAgeGroup: (ageGroup: AgeGroup) => void
  /** 뷰 모드 변경 */
  setViewMode: (mode: ViewMode) => void
  /** 필터 초기화 */
  resetFilters: () => void
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 럭키상점 상품 필터링 훅
 *
 * 오행, 나이대, 뷰모드에 따른 필터링 로직과 파생 데이터를 제공합니다.
 *
 * @example
 * ```tsx
 * const {
 *   selectedOhaeng,
 *   setSelectedOhaeng,
 *   filteredProducts,
 *   hotDealProducts,
 *   resetFilters
 * } = useProductFilter({ products })
 *
 * return (
 *   <>
 *     <OhaengTabs selected={selectedOhaeng} onSelect={setSelectedOhaeng} />
 *     <ProductList products={filteredProducts} />
 *   </>
 * )
 * ```
 */
export function useProductFilter(options: UseProductFilterOptions): UseProductFilterReturn {
  const { products } = options

  // 필터 상태
  const [selectedOhaeng, setSelectedOhaeng] = useState<Ohaeng | 'all'>('all')
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<AgeGroup>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('default')

  // 핫딜 상품 (is_hot_deal: true, 상위 4개)
  const hotDealProducts = useMemo(() => {
    return products.filter((p) => p.is_hot_deal).slice(0, 4)
  }, [products])

  // 트렌드 상품 (trend_score 높은 순, 상위 4개)
  const trendingProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => b.trend_score - a.trend_score)
      .slice(0, 4)
  }, [products])

  // 필터링된 상품 목록
  const filteredProducts = useMemo(() => {
    let result = [...products]

    // 뷰 모드에 따른 필터링
    if (viewMode === 'hotdeal') {
      result = result.filter((p) => p.is_hot_deal)
    } else if (viewMode === 'trending') {
      result = [...result].sort((a, b) => b.trend_score - a.trend_score)
    }

    // 오행 필터
    if (selectedOhaeng !== 'all') {
      result = result.filter((p) => p.ohaeng === selectedOhaeng)
    }

    // 나이대 필터
    if (selectedAgeGroup !== 'all') {
      result = result.filter((p) => p.age_group === selectedAgeGroup)
    }

    return result
  }, [products, selectedOhaeng, selectedAgeGroup, viewMode])

  // 필터 활성화 여부
  const hasActiveFilters = useMemo(() => {
    return selectedOhaeng !== 'all' || selectedAgeGroup !== 'all' || viewMode !== 'default'
  }, [selectedOhaeng, selectedAgeGroup, viewMode])

  // 필터 초기화
  const resetFilters = useCallback(() => {
    setSelectedOhaeng('all')
    setSelectedAgeGroup('all')
    setViewMode('default')
  }, [])

  return {
    selectedOhaeng,
    selectedAgeGroup,
    viewMode,
    filteredProducts,
    hotDealProducts,
    trendingProducts,
    hasActiveFilters,
    setSelectedOhaeng,
    setSelectedAgeGroup,
    setViewMode,
    resetFilters,
  }
}