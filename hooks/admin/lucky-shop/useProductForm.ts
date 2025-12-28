'use client'

import { useState, useCallback } from 'react'
import type { ShopProduct } from './useProductList'

// ============================================================================
// Types
// ============================================================================

export type FormMode = 'create' | 'edit'

export interface ProductFormData {
  product_id: string
  product_name: string
  price: number
  image_url: string
  affiliate_url: string
  description: string
  ohaeng: string
  age_group: string
  category: string
  season: string
  is_hot_deal: boolean
  trend_score: number
  display_order: number
}

export interface UseProductFormOptions {
  /** 폼 제출 핸들러 */
  onSubmit: (data: ProductFormData, mode: FormMode, editingId?: string) => Promise<void>
}

export interface UseProductFormReturn {
  /** 폼 열림 상태 */
  isOpen: boolean
  /** 폼 모드 (create/edit) */
  mode: FormMode
  /** 수정 중인 상품 */
  editingProduct: ShopProduct | null
  /** 폼 데이터 */
  formData: ProductFormData
  /** 제출 중 */
  isSubmitting: boolean
  /** 폼 열기 (생성) */
  openCreateForm: () => void
  /** 폼 열기 (수정) */
  openEditForm: (product: ShopProduct) => void
  /** 폼 닫기 */
  closeForm: () => void
  /** 필드 업데이트 */
  updateField: <K extends keyof ProductFormData>(
    field: K,
    value: ProductFormData[K]
  ) => void
  /** 폼 제출 */
  submitForm: () => Promise<void>
}

// ============================================================================
// Constants
// ============================================================================

const getInitialFormData = (): ProductFormData => ({
  product_id: `manual_${Date.now()}`,
  product_name: '',
  price: 0,
  image_url: '',
  affiliate_url: '',
  description: '',
  ohaeng: '목',
  age_group: 'all',
  category: '',
  season: 'all',
  is_hot_deal: false,
  trend_score: 50,
  display_order: 0,
})

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 상품 생성/수정 폼 상태 관리 훅
 *
 * 폼 열기/닫기, 필드 업데이트, 제출 등을 관리합니다.
 *
 * @example
 * ```tsx
 * const {
 *   isOpen,
 *   mode,
 *   formData,
 *   isSubmitting,
 *   openCreateForm,
 *   openEditForm,
 *   closeForm,
 *   updateField,
 *   submitForm,
 * } = useProductForm({
 *   onSubmit: async (data, mode, id) => { ... }
 * })
 * ```
 */
export function useProductForm(options: UseProductFormOptions): UseProductFormReturn {
  const { onSubmit } = options

  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<FormMode>('create')
  const [editingProduct, setEditingProduct] = useState<ShopProduct | null>(null)
  const [formData, setFormData] = useState<ProductFormData>(getInitialFormData())
  const [isSubmitting, setIsSubmitting] = useState(false)

  const openCreateForm = useCallback(() => {
    setMode('create')
    setEditingProduct(null)
    setFormData(getInitialFormData())
    setIsOpen(true)
  }, [])

  const openEditForm = useCallback((product: ShopProduct) => {
    setMode('edit')
    setEditingProduct(product)
    setFormData({
      product_id: product.product_id,
      product_name: product.product_name,
      price: product.price,
      image_url: product.image_url || '',
      affiliate_url: product.affiliate_url || '',
      description: product.description || '',
      ohaeng: product.ohaeng,
      age_group: product.age_group || 'all',
      category: product.category || '',
      season: product.season || 'all',
      is_hot_deal: product.is_hot_deal || false,
      trend_score: product.trend_score || 50,
      display_order: product.display_order || 0,
    })
    setIsOpen(true)
  }, [])

  const closeForm = useCallback(() => {
    setIsOpen(false)
    // 닫을 때 상태 초기화 (약간의 딜레이로 애니메이션 고려)
    setTimeout(() => {
      setEditingProduct(null)
      setFormData(getInitialFormData())
    }, 150)
  }, [])

  const updateField = useCallback(<K extends keyof ProductFormData>(
    field: K,
    value: ProductFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }, [])

  const submitForm = useCallback(async () => {
    try {
      setIsSubmitting(true)
      await onSubmit(formData, mode, editingProduct?.id)
      closeForm()
    } finally {
      setIsSubmitting(false)
    }
  }, [formData, mode, editingProduct, onSubmit, closeForm])

  return {
    isOpen,
    mode,
    editingProduct,
    formData,
    isSubmitting,
    openCreateForm,
    openEditForm,
    closeForm,
    updateField,
    submitForm,
  }
}
