/**
 * AI Types
 *
 * AI 지시문 규칙 관련 타입
 */

export interface AiInstructionRule {
  id: string
  keyword: string
  instruction: string
  priority: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AiInstructionRuleFormData {
  keyword: string
  instruction: string
  priority?: number
  is_active?: boolean
}
