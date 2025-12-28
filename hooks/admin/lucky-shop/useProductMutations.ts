'use client'

import { useState, useCallback } from 'react'
import { toast } from 'sonner'
import type { ShopProduct } from './useProductList'
import type { ProductFormData, FormMode } from './useProductForm'

// ============================================================================
// Types
// ============================================================================

export interface UseProductMutationsOptions {
  /** 상품 추가 콜백 */
  onProductAdd: (product: ShopProduct) => void
  /** 상품 수정 콜백 */
  onProductUpdate: (id: string, product: ShopProduct) => void
  /** 상품 삭제 콜백 */
  onProductRemove: (id: string) => void
  /** 상품 필드 업데이트 콜백 (낙관적 업데이트용) */
  onProductFieldUpdate: <K extends keyof ShopProduct>(
    id: string,
    field: K,
    value: ShopProduct[K]
  ) => void
}

export interface UseProductMutationsReturn {
  /** 토글 중인 상품 ID */
  togglingId: string | null
  /** 삭제 다이얼로그 열림 상태 */
  deleteDialogOpen: boolean
  /** 삭제 대상 상품 ID */
  deletingProductId: string | null
  /** 활성 상태 토글 */
  toggleActive: (productId: string, currentActive: boolean) => Promise<void>
  /** 핫딜 상태 토글 */
  toggleHotDeal: (productId: string, currentHotDeal: boolean) => Promise<void>
  /** 삭제 클릭 (다이얼로그 열기) */
  openDeleteDialog: (productId: string) => void
  /** 삭제 다이얼로그 닫기 */
  closeDeleteDialog: () => void
  /** 삭제 확인 */
  confirmDelete: () => Promise<void>
  /** 상품 저장 (생성/수정) */
  saveProduct: (data: ProductFormData, mode: FormMode, editingId?: string) => Promise<void>
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 상품 CRUD 작업 훅
 *
 * 생성, 수정, 삭제, 토글 작업을 처리하며
 * 낙관적 업데이트와 에러 처리를 포함합니다.
 *
 * @example
 * ```tsx
 * const {
 *   togglingId,
 *   deleteDialogOpen,
 *   toggleActive,
 *   toggleHotDeal,
 *   openDeleteDialog,
 *   confirmDelete,
 *   saveProduct,
 * } = useProductMutations({
 *   onProductAdd: addProduct,
 *   onProductUpdate: updateProduct,
 *   onProductRemove: removeProduct,
 *   onProductFieldUpdate: updateProductField,
 * })
 * ```
 */
export function useProductMutations(
  options: UseProductMutationsOptions
): UseProductMutationsReturn {
  const { onProductAdd, onProductUpdate, onProductRemove, onProductFieldUpdate } = options

  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null)

  // 활성 상태 토글 (낙관적 업데이트)
  const toggleActive = useCallback(
    async (productId: string, currentActive: boolean) => {
      const newValue = !currentActive

      try {
        setTogglingId(productId)

        // 낙관적 업데이트
        onProductFieldUpdate(productId, 'is_active', newValue)

        const response = await fetch(`/api/admin/lucky-shop/products/${productId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_active: newValue }),
        })

        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || 'Failed to update')
        }

        toast.success(currentActive ? '상품이 비활성화되었습니다' : '상품이 활성화되었습니다')
      } catch (error) {
        // 롤백
        onProductFieldUpdate(productId, 'is_active', currentActive)
        console.error('Toggle error:', error)
        toast.error('상태 변경에 실패했습니다')
      } finally {
        setTogglingId(null)
      }
    },
    [onProductFieldUpdate]
  )

  // 핫딜 상태 토글 (낙관적 업데이트)
  const toggleHotDeal = useCallback(
    async (productId: string, currentHotDeal: boolean) => {
      const newValue = !currentHotDeal

      try {
        setTogglingId(productId)

        // 낙관적 업데이트
        onProductFieldUpdate(productId, 'is_hot_deal', newValue)

        const response = await fetch(`/api/admin/lucky-shop/products/${productId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_hot_deal: newValue }),
        })

        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || 'Failed to update')
        }

        toast.success(currentHotDeal ? '핫딜 해제됨' : '핫딜로 설정됨')
      } catch (error) {
        // 롤백
        onProductFieldUpdate(productId, 'is_hot_deal', currentHotDeal)
        console.error('Toggle error:', error)
        toast.error('상태 변경에 실패했습니다')
      } finally {
        setTogglingId(null)
      }
    },
    [onProductFieldUpdate]
  )

  // 삭제 다이얼로그 열기
  const openDeleteDialog = useCallback((productId: string) => {
    setDeletingProductId(productId)
    setDeleteDialogOpen(true)
  }, [])

  // 삭제 다이얼로그 닫기
  const closeDeleteDialog = useCallback(() => {
    setDeleteDialogOpen(false)
    setDeletingProductId(null)
  }, [])

  // 삭제 확인
  const confirmDelete = useCallback(async () => {
    if (!deletingProductId) return

    try {
      const response = await fetch(`/api/admin/lucky-shop/products/${deletingProductId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete')
      }

      onProductRemove(deletingProductId)
      toast.success('상품이 삭제되었습니다')
    } catch (error) {
      console.error('Delete error:', error)
      toast.error('삭제에 실패했습니다')
    } finally {
      setDeleteDialogOpen(false)
      setDeletingProductId(null)
    }
  }, [deletingProductId, onProductRemove])

  // 상품 저장 (생성/수정)
  const saveProduct = useCallback(
    async (data: ProductFormData, mode: FormMode, editingId?: string) => {
      const productData = {
        product_id: data.product_id,
        product_name: data.product_name,
        price: data.price,
        image_url: data.image_url || null,
        affiliate_url: data.affiliate_url || null,
        description: data.description || null,
        ohaeng: data.ohaeng,
        age_group: data.age_group,
        category: data.category || null,
        season: data.season,
        is_hot_deal: data.is_hot_deal,
        trend_score: data.trend_score,
        display_order: data.display_order,
        source: 'manual',
        is_active: true,
      }

      if (mode === 'create') {
        const response = await fetch('/api/admin/lucky-shop/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Failed to create product')
        }

        const { product: newProduct } = await response.json()
        onProductAdd(newProduct)
        toast.success('상품이 등록되었습니다')
      } else if (editingId) {
        const response = await fetch(`/api/admin/lucky-shop/products/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Failed to update product')
        }

        const { product: updatedProduct } = await response.json()
        onProductUpdate(editingId, updatedProduct)
        toast.success('상품이 수정되었습니다')
      }
    },
    [onProductAdd, onProductUpdate]
  )

  return {
    togglingId,
    deleteDialogOpen,
    deletingProductId,
    toggleActive,
    toggleHotDeal,
    openDeleteDialog,
    closeDeleteDialog,
    confirmDelete,
    saveProduct,
  }
}
