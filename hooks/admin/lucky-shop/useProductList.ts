'use client'

import { useState, useCallback } from 'react'
import type { Database } from '@/types/database'

// ============================================================================
// Types
// ============================================================================

export type ShopProduct = Database['public']['Tables']['content_shop_products']['Row']

export interface UseProductListOptions {
  /** 초기 상품 목록 */
  initialProducts: ShopProduct[]
}

export interface UseProductListReturn {
  /** 상품 목록 */
  products: ShopProduct[]
  /** 상품 목록 설정 */
  setProducts: React.Dispatch<React.SetStateAction<ShopProduct[]>>
  /** 상품 추가 */
  addProduct: (product: ShopProduct) => void
  /** 상품 수정 */
  updateProduct: (id: string, product: ShopProduct) => void
  /** 상품 삭제 */
  removeProduct: (id: string) => void
  /** 상품 필드 업데이트 (낙관적 업데이트용) */
  updateProductField: <K extends keyof ShopProduct>(
    id: string,
    field: K,
    value: ShopProduct[K]
  ) => void
  /** 전체 상품 수 */
  totalCount: number
  /** 활성 상품 수 */
  activeCount: number
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 상품 목록 상태 관리 훅
 *
 * Server Component에서 받은 initialProducts를 관리하고,
 * CRUD 작업 후 상태 업데이트를 위한 함수들을 제공합니다.
 *
 * @example
 * ```tsx
 * const {
 *   products,
 *   addProduct,
 *   updateProduct,
 *   removeProduct,
 *   totalCount,
 *   activeCount,
 * } = useProductList({ initialProducts })
 * ```
 */
export function useProductList(options: UseProductListOptions): UseProductListReturn {
  const { initialProducts } = options
  const [products, setProducts] = useState<ShopProduct[]>(initialProducts)

  const addProduct = useCallback((product: ShopProduct) => {
    setProducts((prev) => [product, ...prev])
  }, [])

  const updateProduct = useCallback((id: string, product: ShopProduct) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? product : p)))
  }, [])

  const removeProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const updateProductField = useCallback(<K extends keyof ShopProduct>(
    id: string,
    field: K,
    value: ShopProduct[K]
  ) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    )
  }, [])

  return {
    products,
    setProducts,
    addProduct,
    updateProduct,
    removeProduct,
    updateProductField,
    totalCount: products.length,
    activeCount: products.filter((p) => p.is_active).length,
  }
}
