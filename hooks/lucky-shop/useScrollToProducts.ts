'use client'

import { useRef, useCallback } from 'react'
import type { ViewMode } from './useProductFilter'

// ============================================================================
// Types
// ============================================================================

export interface UseScrollToProductsOptions {
  /** 스크롤 딜레이 (ms, default: 100) */
  delay?: number
  /** 스크롤 동작 (default: 'smooth') */
  behavior?: ScrollBehavior
  /** 스크롤 정렬 (default: 'start') */
  block?: ScrollLogicalPosition
}

export interface UseScrollToProductsReturn {
  /** 상품 목록 ref */
  productListRef: React.RefObject<HTMLDivElement | null>
  /** 상품 목록으로 스크롤 */
  scrollToProducts: () => void
  /** 뷰모드 변경 + 스크롤 (핸들러용) */
  handleViewAll: (mode: ViewMode, setViewMode: (mode: ViewMode) => void) => void
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 럭키상점 상품 목록 스크롤 제어 훅
 *
 * 전체보기 버튼 클릭 시 상품 목록으로 스크롤하는 기능을 제공합니다.
 *
 * @example
 * ```tsx
 * const { productListRef, handleViewAll } = useScrollToProducts()
 * const { setViewMode } = useProductFilter({ products })
 *
 * return (
 *   <>
 *     <button onClick={() => handleViewAll('hotdeal', setViewMode)}>
 *       전체보기
 *     </button>
 *     <div ref={productListRef}>
 *       <ProductList products={filteredProducts} />
 *     </div>
 *   </>
 * )
 * ```
 */
export function useScrollToProducts(
  options: UseScrollToProductsOptions = {}
): UseScrollToProductsReturn {
  const { delay = 100, behavior = 'smooth', block = 'start' } = options

  const productListRef = useRef<HTMLDivElement | null>(null)

  // 상품 목록으로 스크롤
  const scrollToProducts = useCallback(() => {
    setTimeout(() => {
      productListRef.current?.scrollIntoView({ behavior, block })
    }, delay)
  }, [delay, behavior, block])

  // 뷰모드 변경 + 스크롤 (전체보기 핸들러)
  const handleViewAll = useCallback(
    (mode: ViewMode, setViewMode: (mode: ViewMode) => void) => {
      setViewMode(mode)
      scrollToProducts()
    },
    [scrollToProducts]
  )

  return {
    productListRef,
    scrollToProducts,
    handleViewAll,
  }
}