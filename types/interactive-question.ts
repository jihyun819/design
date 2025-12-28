/**
 * Interactive Question 타입 정의
 *
 * AI 기반 동적 질문 시스템의 타입들입니다.
 */

/** 질문 선택지 */
export interface QuestionOption {
  value: number
  label: string
}

/** 질문 타입 */
export type QuestionType =
  | 'career'
  | 'relationship'
  | 'wealth'
  | 'health'
  | 'timing'
  | 'general'

/** 동적 질문 (프론트엔드용) */
export interface InteractiveQuestion {
  id?: string
  question_type: QuestionType
  question_text: string
  suggested_answer?: string
  context_keys?: string[]
  is_premium?: boolean
  /** 동적 질문 여부 (AI 생성) */
  is_dynamic?: boolean
  /** 가설 타입 (동적 질문용) */
  hypothesis_type?: string
  /** 선택지 목록 (동적 질문용) */
  options?: QuestionOption[]
}

/** 응답 제출 요청 */
export interface SubmitResponseRequest {
  user_id: string
  report_id: string
  question_id: string
  question_category: string
  response_value: number
  response_text?: string
  hypothesis_type?: string
  generated_question_text?: string
}

/** 응답 제출 응답 */
export interface SubmitResponseResponse {
  success: boolean
  response_id?: string
  points_granted?: number
  error?: string
}

/** 질문 응답 상태 */
export interface QuestionResponseState {
  questionId: string
  value: number | null
  isSubmitted: boolean
  isSubmitting: boolean
}

/** 포인트 설정 타입 */
export type PointSettingType = 'per_question' | 'session_complete' | 'category_bonus'

/** 포인트 설정 */
export interface PointSetting {
  id: string
  setting_type: PointSettingType
  points_amount: number
  is_active: boolean
  description?: string
}
