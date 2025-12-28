/**
 * 사용자용 선택 질문 조회 API
 *
 * GET /api/questions
 *
 * 비즈니스 로직:
 * 1. custom_questions 테이블에서 is_active = true인 질문만 조회
 * 2. order_index 오름차순 정렬
 * 3. 삭제된 질문 제외
 *
 * 인증: 불필요 (public endpoint)
 */

import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getDefaultConfig } from '@/types/question'
import type { QuestionType } from '@/types/question'
import type { CustomQuestion } from '@/types/admin'

interface QuestionsResponse {
  questions: CustomQuestion[]
}

interface ErrorResponse {
  error: string
}

// DB에서 조회한 질문 레코드 타입
interface QuestionRecord {
  id: string
  question_text: string
  question_type: string
  options: string[] | null
  is_required: boolean
  config: Record<string, unknown> | null
  order_index: number
  is_active: boolean
  created_at: string
  updated_at: string
}

// 하위 호환성을 위한 질문 정규화
function normalizeQuestion(question: QuestionRecord): CustomQuestion {
  const normalizedConfig = (!question.config || Object.keys(question.config).length === 0)
    ? {
        ...getDefaultConfig(question.question_type as QuestionType),
        isRequired: question.is_required ?? false,
        ...(question.question_type === 'select' && question.options
          ? { options: question.options }
          : {}),
      }
    : question.config

  return {
    ...question,
    config: normalizedConfig,
  } as CustomQuestion
}

// GET: 활성화된 선택 질문 목록 조회
export async function GET(): Promise<NextResponse<QuestionsResponse | ErrorResponse>> {
  try {
    const supabase = await createServerSupabaseClient()

    // is_active = true인 질문만 조회, order_index 오름차순 정렬
    const { data: questions, error } = await supabase
      .from('custom_questions')
      .select('id, question_text, question_type, options, is_required, config, order_index, is_active, created_at, updated_at')
      .eq('is_active', true)
      .order('order_index', { ascending: true })

    if (error) {
      console.error('Questions query error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch questions' },
        { status: 500 }
      )
    }

    // 하위 호환성을 위해 config 필드 정규화
    const normalizedQuestions = questions?.map(normalizeQuestion) ?? []

    return NextResponse.json({ questions: normalizedQuestions })
  } catch (error) {
    console.error('Unexpected error in GET /api/questions:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
