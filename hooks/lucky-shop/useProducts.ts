'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import type { LuckyShopProduct } from '@/types/lucky-shop'

// ============================================================================
// Types
// ============================================================================

export interface UseProductsOptions {
  /** 자동 조회 여부 (default: true) */
  autoFetch?: boolean
  /** 폴백 데이터 (API 실패 시) */
  fallbackData?: LuckyShopProduct[]
}

export interface UseProductsReturn {
  /** 로딩 중 */
  isLoading: boolean
  /** 상품 목록 */
  products: LuckyShopProduct[]
  /** 에러 */
  error: string | null
  /** 재조회 */
  refetch: () => Promise<void>
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 럭키상점 상품 데이터 로딩 훅
 *
 * API에서 상품 목록을 조회하고, 실패 시 폴백 데이터를 사용합니다.
 *
 * @example
 * ```tsx
 * const { isLoading, products, refetch } = useProducts({
 *   fallbackData: MOCK_PRODUCTS
 * })
 *
 * if (isLoading) return <Skeleton />
 * return <ProductList products={products} />
 * ```
 */
export function useProducts(options: UseProductsOptions = {}): UseProductsReturn {
  const { autoFetch = true, fallbackData = [] } = options

  const [isLoading, setIsLoading] = useState(true)
  const [products, setProducts] = useState<LuckyShopProduct[]>([])
  const [error, setError] = useState<string | null>(null)

  // Strict Mode 대응: 중복 요청 방지
  const isFetchingRef = useRef(false)

  const fetchProducts = useCallback(async () => {
    if (isFetchingRef.current) return
    isFetchingRef.current = true

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/lucky-shop/products')

      if (response.ok) {
        const data = await response.json()
        setProducts(data.products || [])
      } else {
        // API 실패 시 폴백 데이터 사용
        console.warn('API failed, using fallback data')
        setProducts(fallbackData)
        setError('상품 조회 실패 - 기본 데이터 사용')
      }
    } catch (err) {
      console.error('Failed to fetch products:', err)
      // 에러 시 폴백 데이터 사용
      setProducts(fallbackData)
      setError(err instanceof Error ? err.message : '상품 조회 중 오류')
    } finally {
      setIsLoading(false)
      isFetchingRef.current = false
    }
  }, [fallbackData])

  useEffect(() => {
    if (autoFetch) {
      fetchProducts()
    }
  }, [autoFetch, fetchProducts])

  return {
    isLoading,
    products,
    error,
    refetch: fetchProducts,
  }
}