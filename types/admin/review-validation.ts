/**
 * Review Validation Types
 *
 * 외부 리뷰 검증 규칙 관련 타입
 */

export interface ReviewValidationRule {
  id: string
  target: 'title' | 'content' | 'both'
  keywords: string[]
  condition: 'any_required' | 'all_required' | 'any_optional' | 'none'
  description?: string
}

export interface ReviewValidationConfig {
  rules: ReviewValidationRule[]
  pass_criteria?: string
}
