// 선택 질문 유효성 검사 스키마 (Zod)
import { z } from 'zod'
import type { QuestionType, AnyQuestionConfig, CustomQuestion } from '@/types/question'

// ============ 기본 Config 스키마 ============
const baseConfigSchema = z.object({
  placeholder: z.string().max(200).optional(),
  isRequired: z.boolean().optional(),
  helpText: z.string().max(500).optional(),
})

// ============ 타입별 Config 스키마 ============
export const textConfigSchema = baseConfigSchema.extend({
  maxLength: z.number().min(1).max(10000).optional(),
  minLength: z.number().min(0).optional(),
  isTextarea: z.boolean().optional(),
  rows: z.number().min(2).max(20).optional(),
}).refine(
  (data) => !data.minLength || !data.maxLength || data.minLength <= data.maxLength,
  { message: '최소 글자수는 최대 글자수보다 작거나 같아야 합니다' }
)

export const numberConfigSchema = baseConfigSchema.extend({
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().positive().optional(),
}).refine(
  (data) => data.min === undefined || data.max === undefined || data.min <= data.max,
  { message: '최소값은 최대값보다 작거나 같아야 합니다' }
)

export const dateConfigSchema = baseConfigSchema.extend({
  minDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '날짜 형식은 YYYY-MM-DD입니다').optional(),
  maxDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '날짜 형식은 YYYY-MM-DD입니다').optional(),
}).refine(
  (data) => !data.minDate || !data.maxDate || data.minDate <= data.maxDate,
  { message: '최소 날짜는 최대 날짜보다 이전이어야 합니다' }
)

export const selectConfigSchema = baseConfigSchema.extend({
  options: z.array(z.string().min(1, '옵션 값을 입력해주세요')).min(1, '최소 1개 이상의 옵션이 필요합니다'),
  allowMultiple: z.boolean().optional(),
})

// ============ 타입별 스키마 맵 ============
export const configSchemaByType = {
  text: textConfigSchema,
  number: numberConfigSchema,
  date: dateConfigSchema,
  select: selectConfigSchema,
} as const

// ============ 질문 폼 스키마 ============
export const questionFormSchema = z.object({
  question_text: z.string().min(1, '질문을 입력해주세요').max(500, '질문은 최대 500자까지 입력 가능합니다'),
  question_type: z.enum(['text', 'number', 'date', 'select']),
  config: z.object({}).passthrough(), // 동적 검증은 validateQuestionConfig에서 처리
  order_index: z.number().int().min(0).optional(),
  is_active: z.boolean().optional(),
})

// ============ Config 동적 검증 함수 ============
export function validateQuestionConfig(
  type: QuestionType,
  config: AnyQuestionConfig
): { success: boolean; error?: string } {
  const schema = configSchemaByType[type]
  const result = schema.safeParse(config)

  if (result.success) {
    return { success: true }
  }

  const firstError = result.error.issues[0]
  return {
    success: false,
    error: firstError?.message || '설정 값이 올바르지 않습니다',
  }
}

// ============ 사용자 답변 유효성 검사 ============
export interface AnswerValidationResult {
  isValid: boolean
  errors: string[]
}

export function validateAnswer(
  question: CustomQuestion,
  answer: string | number | undefined
): AnswerValidationResult {
  const errors: string[] = []
  const { question_type, config } = question
  const value = answer ?? ''

  // 필수 검사
  if (config.isRequired && (value === '' || value === undefined)) {
    errors.push('이 항목은 필수입니다')
    return { isValid: false, errors }
  }

  // 값이 없고 필수가 아니면 통과
  if (value === '' || value === undefined) {
    return { isValid: true, errors: [] }
  }

  // 타입별 검사
  switch (question_type) {
    case 'text': {
      const textConfig = config as { maxLength?: number; minLength?: number }
      const strValue = String(value)

      if (textConfig.minLength !== undefined && strValue.length < textConfig.minLength) {
        errors.push(`최소 ${textConfig.minLength}자 이상 입력해주세요`)
      }
      if (textConfig.maxLength !== undefined && strValue.length > textConfig.maxLength) {
        errors.push(`최대 ${textConfig.maxLength}자까지 입력 가능합니다`)
      }
      break
    }

    case 'number': {
      const numConfig = config as { min?: number; max?: number }
      const numValue = Number(value)

      if (isNaN(numValue)) {
        errors.push('유효한 숫자를 입력해주세요')
        break
      }
      if (numConfig.min !== undefined && numValue < numConfig.min) {
        errors.push(`최소값은 ${numConfig.min}입니다`)
      }
      if (numConfig.max !== undefined && numValue > numConfig.max) {
        errors.push(`최대값은 ${numConfig.max}입니다`)
      }
      break
    }

    case 'date': {
      const dateConfig = config as { minDate?: string; maxDate?: string }
      const strValue = String(value)

      if (!/^\d{4}-\d{2}-\d{2}$/.test(strValue)) {
        errors.push('유효한 날짜 형식을 입력해주세요 (YYYY-MM-DD)')
        break
      }
      if (dateConfig.minDate && strValue < dateConfig.minDate) {
        errors.push(`${dateConfig.minDate} 이후 날짜를 선택해주세요`)
      }
      if (dateConfig.maxDate && strValue > dateConfig.maxDate) {
        errors.push(`${dateConfig.maxDate} 이전 날짜를 선택해주세요`)
      }
      break
    }

    case 'select': {
      const selectConfig = config as { options: string[] }
      const strValue = String(value)

      if (!selectConfig.options.includes(strValue)) {
        errors.push('유효한 옵션을 선택해주세요')
      }
      break
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}
