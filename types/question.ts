// 선택 질문 관련 타입 정의
// JSONB config 필드 기반 확장 가능한 구조

export type QuestionType = 'text' | 'number' | 'date' | 'select'

// ============ 기본 Config (모든 타입 공통) ============
interface BaseConfig {
  placeholder?: string
  isRequired?: boolean
  helpText?: string
}

// ============ 타입별 Config 정의 ============
export interface TextConfig extends BaseConfig {
  maxLength?: number
  minLength?: number
  isTextarea?: boolean
  rows?: number // textarea일 때 행 수
}

export interface NumberConfig extends BaseConfig {
  min?: number
  max?: number
  step?: number // 증가 단위
}

export interface DateConfig extends BaseConfig {
  minDate?: string // YYYY-MM-DD
  maxDate?: string
}

export interface SelectConfig extends BaseConfig {
  options: string[]
  allowMultiple?: boolean // 향후 다중 선택 지원
}

// ============ 타입별 Config 매핑 ============
export type QuestionConfigByType = {
  text: TextConfig
  number: NumberConfig
  date: DateConfig
  select: SelectConfig
}

// 타입에 따른 config 자동 추론
export type QuestionConfig<T extends QuestionType = QuestionType> =
  T extends 'text' ? TextConfig :
  T extends 'number' ? NumberConfig :
  T extends 'date' ? DateConfig :
  T extends 'select' ? SelectConfig :
  BaseConfig

// 모든 타입의 Config 유니온
export type AnyQuestionConfig = TextConfig | NumberConfig | DateConfig | SelectConfig

// ============ CustomQuestion 통합 타입 ============
export interface CustomQuestion {
  id: string
  question_text: string
  question_type: QuestionType
  config: AnyQuestionConfig
  order_index: number
  is_active: boolean
  created_at: string
  updated_at: string

  // Deprecated (마이그레이션 후 제거 예정)
  options?: string[]
  is_required?: boolean
}

// ============ 폼 데이터 타입 ============
export interface QuestionFormData {
  question_text: string
  question_type: QuestionType
  config: AnyQuestionConfig
  order_index?: number
  is_active?: boolean
}

// ============ 타입별 기본 Config 값 ============
export const defaultConfigByType: QuestionConfigByType = {
  text: {
    placeholder: '',
    isRequired: false,
    maxLength: undefined,
    minLength: undefined,
    isTextarea: false,
    rows: 3,
  },
  number: {
    placeholder: '',
    isRequired: false,
    min: undefined,
    max: undefined,
    step: 1,
  },
  date: {
    placeholder: '',
    isRequired: false,
    minDate: undefined,
    maxDate: undefined,
  },
  select: {
    placeholder: '선택해주세요',
    isRequired: false,
    options: [],
    allowMultiple: false,
  },
}

// ============ 타입 가드 함수 ============
export function isTextConfig(config: AnyQuestionConfig): config is TextConfig {
  return 'maxLength' in config || 'isTextarea' in config || 'rows' in config
}

export function isNumberConfig(config: AnyQuestionConfig): config is NumberConfig {
  return 'min' in config || 'max' in config || 'step' in config
}

export function isDateConfig(config: AnyQuestionConfig): config is DateConfig {
  return 'minDate' in config || 'maxDate' in config
}

export function isSelectConfig(config: AnyQuestionConfig): config is SelectConfig {
  return 'options' in config && Array.isArray((config as SelectConfig).options)
}

// ============ Config 유틸리티 함수 ============
export function getDefaultConfig(type: QuestionType): AnyQuestionConfig {
  return { ...defaultConfigByType[type] }
}

export function mergeConfig(
  type: QuestionType,
  partial: Partial<AnyQuestionConfig>
): AnyQuestionConfig {
  return { ...getDefaultConfig(type), ...partial }
}
