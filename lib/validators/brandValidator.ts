/**
 * Brand Validator
 *
 * 브랜드 생성/수정 시 입력값 검증
 * Result 모나드를 사용하여 명시적 에러 처리
 */

import { Result } from '@/shared/result'
import type { GiftCategory } from '@/types/giftshop'

/**
 * 브랜드 생성 시 허용되는 카테고리
 * 'all'은 필터링용이므로 제외
 */
const VALID_BRAND_CATEGORIES: GiftCategory[] = [
  'coffee',
  'convenience',
  'chicken',
  'pizza',
  'bakery',
  'icecream',
  'restaurant',
  'etc',
]

/**
 * 브랜드 생성 입력 타입
 */
export type CreateBrandInput = {
  brandName: string
  brandCode?: string
  category: GiftCategory
}

/**
 * 브랜드 수정 입력 타입
 */
export type UpdateBrandInput = {
  brandName: string
  brandCode?: string
  category: GiftCategory
  isActive: boolean
}

/**
 * 브랜드 입력값 검증
 *
 * @param data - 검증할 입력 데이터 (unknown 타입으로 받아서 안전하게 검증)
 * @returns Result<CreateBrandInput, string> - 성공 시 정제된 입력, 실패 시 에러 메시지
 *
 * @example
 * ```typescript
 * const result = validateBrandInput(req.body)
 * if (result.isErr()) {
 *   return NextResponse.json({ error: result.getError() }, { status: 400 })
 * }
 * const input = result.getValue()
 * ```
 */
export function validateBrandInput(data: unknown): Result<CreateBrandInput, string> {
  // 기본 객체 검증
  if (!data || typeof data !== 'object') {
    return Result.err('잘못된 요청입니다')
  }

  const { brand_name, brand_code, category } = data as Record<string, unknown>

  // brand_name 검증: 필수, 비어있지 않은 문자열
  if (!brand_name || typeof brand_name !== 'string' || brand_name.trim() === '') {
    return Result.err('브랜드명은 필수입니다')
  }

  // category 검증: 필수, 유효한 카테고리
  if (!category || !VALID_BRAND_CATEGORIES.includes(category as GiftCategory)) {
    return Result.err('유효하지 않은 카테고리입니다')
  }

  // 성공: camelCase로 변환된 입력 반환
  return Result.ok({
    brandName: brand_name.trim(),
    brandCode: typeof brand_code === 'string' ? brand_code : undefined,
    category: category as GiftCategory,
  })
}

/**
 * 브랜드 수정 입력값 검증
 *
 * @param data - 검증할 입력 데이터 (unknown 타입으로 받아서 안전하게 검증)
 * @returns Result<UpdateBrandInput, string> - 성공 시 정제된 입력, 실패 시 에러 메시지
 *
 * @example
 * ```typescript
 * const result = validateBrandUpdateInput(req.body)
 * if (result.isErr()) {
 *   return NextResponse.json({ error: result.getError() }, { status: 400 })
 * }
 * const input = result.getValue()
 * ```
 */
export function validateBrandUpdateInput(data: unknown): Result<UpdateBrandInput, string> {
  // 기본 객체 검증
  if (!data || typeof data !== 'object') {
    return Result.err('잘못된 요청입니다')
  }

  const { brand_name, brand_code, category, is_active } = data as Record<string, unknown>

  // brand_name 검증: 필수, 비어있지 않은 문자열
  if (!brand_name || typeof brand_name !== 'string' || brand_name.trim() === '') {
    return Result.err('브랜드명은 필수입니다')
  }

  // category 검증: 필수, 유효한 카테고리
  if (!category || !VALID_BRAND_CATEGORIES.includes(category as GiftCategory)) {
    return Result.err('유효하지 않은 카테고리입니다')
  }

  // 성공: camelCase로 변환된 입력 반환
  return Result.ok({
    brandName: brand_name.trim(),
    brandCode: typeof brand_code === 'string' ? brand_code : undefined,
    category: category as GiftCategory,
    isActive: typeof is_active === 'boolean' ? is_active : true,
  })
}
