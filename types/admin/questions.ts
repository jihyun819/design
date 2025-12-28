/**
 * Questions Types
 *
 * 선택 질문 관련 타입 (types/question.ts에서 re-export)
 */

// 새로운 타입은 types/question.ts에서 import하여 사용
export type {
  QuestionType,
  CustomQuestion,
  QuestionFormData,
  TextConfig,
  NumberConfig,
  DateConfig,
  SelectConfig,
  AnyQuestionConfig,
} from '../question'

export { getDefaultConfig, defaultConfigByType } from '../question'
