/**
 * Review Keyword Rules Types
 *
 * 외부 리뷰 검증용 키워드 룰 관련 타입 정의
 */

// =============================================================================
// Types
// =============================================================================

export interface ReviewKeywordRule {
  id: string
  rule_id: string
  rule_name: string
  target: 'title' | 'content' | 'both'
  keywords: string[]
  condition: 'any_required' | 'all_required' | 'any_optional' | 'none'
  description: string | null
  min_count: number
  score_weight: number  // DEPRECATED
  is_active: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface RuleFormData {
  rule_id: string
  rule_name: string
  target: 'title' | 'content' | 'both'
  keywords: string
  condition: 'any_required' | 'all_required' | 'any_optional' | 'none'
  description: string
  min_count: number
  score_weight: number  // DEPRECATED
  is_active: boolean
  display_order: number
}

export type RuleTarget = 'title' | 'content' | 'both'
export type RuleCondition = 'any_required' | 'all_required' | 'any_optional' | 'none'

// =============================================================================
// Constants
// =============================================================================

export const initialFormData: RuleFormData = {
  rule_id: '',
  rule_name: '',
  target: 'both',
  keywords: '',
  condition: 'any_required',
  description: '',
  min_count: 1,
  score_weight: 10,  // DEPRECATED
  is_active: true,
  display_order: 0,
}

export const TARGET_OPTIONS = [
  { value: 'both', label: '제목 + 본문' },
  { value: 'title', label: '제목만' },
  { value: 'content', label: '본문만' },
] as const

export const CONDITION_OPTIONS = [
  { value: 'any_required', label: '필수 (하나라도 min_count회 이상)' },
  { value: 'all_required', label: '필수 (모두 각각 min_count회 이상)' },
  { value: 'any_optional', label: '선택 (DEPRECATED - 사용 안 함)' },
  { value: 'none', label: '금지 (DEPRECATED - 사용 안 함)' },
] as const
