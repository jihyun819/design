/**
 * 상품 관련 상수
 * 하드코딩된 ID들을 중앙 관리
 */

export const PRODUCTS = {
  /** 사주 운세 보고서 상품 ID */
  SAJU_REPORT: '8b721753-dfaa-4391-80ad-03cdb76bcbe2',
} as const

export const PRODUCT_NAMES = {
  [PRODUCTS.SAJU_REPORT]: '럭키베리 사주 운세 보고서',
} as const

export type ProductId = typeof PRODUCTS[keyof typeof PRODUCTS]
