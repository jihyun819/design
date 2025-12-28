// ============================================================================
// Admin Lucky Shop Hooks - Clean Architecture
// ============================================================================

// useProductList: 상품 목록 상태 관리
export { useProductList } from './useProductList'
export type {
  ShopProduct,
  UseProductListOptions,
  UseProductListReturn,
} from './useProductList'

// useProductFilters: 필터링 + 오행별 통계
export { useProductFilters } from './useProductFilters'
export type {
  OhaengType,
  OhaengStats,
  FilterState,
  UseProductFiltersOptions,
  UseProductFiltersReturn,
} from './useProductFilters'

// useProductForm: 생성/수정 폼 상태
export { useProductForm } from './useProductForm'
export type {
  FormMode,
  ProductFormData,
  UseProductFormOptions,
  UseProductFormReturn,
} from './useProductForm'

// useProductMutations: CRUD 작업 (낙관적 업데이트 포함)
export { useProductMutations } from './useProductMutations'
export type {
  UseProductMutationsOptions,
  UseProductMutationsReturn,
} from './useProductMutations'
