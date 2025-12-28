/**
 * Questions API Routes
 *
 * GET: 질문 목록 조회
 * POST: 새 질문 생성
 *
 * SOLID 원칙 적용:
 * - S: 질문 CRUD 담당
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { getDefaultConfig } from '@/types/question'
import type { QuestionType, AnyQuestionConfig, SelectConfig, CustomQuestion } from '@/types/question'

// DB에서 조회한 raw question 타입
interface RawQuestion {
  id: string
  question_text: string
  question_type: QuestionType
  options?: string[] | null
  is_required?: boolean
  config?: AnyQuestionConfig | null
  order_index: number
  is_active: boolean
  created_at: string
  updated_at: string
}

// 기존 데이터와 새 config 필드 병합 (하위 호환성)
function normalizeQuestion(question: RawQuestion): CustomQuestion {
  // config가 없거나 빈 객체인 경우 기본값으로 생성
  let config: AnyQuestionConfig
  if (!question.config || Object.keys(question.config).length === 0) {
    const defaultConfig = getDefaultConfig(question.question_type as QuestionType)
    config = {
      ...defaultConfig,
      isRequired: question.is_required ?? false,
      // select 타입인 경우 기존 options 필드 사용
      ...(question.question_type === 'select' && question.options
        ? { options: question.options }
        : {}),
    }
  } else {
    config = question.config
  }

  return {
    id: question.id,
    question_text: question.question_text,
    question_type: question.question_type,
    config,
    order_index: question.order_index,
    is_active: question.is_active,
    created_at: question.created_at,
    updated_at: question.updated_at,
    options: question.options ?? undefined,
    is_required: question.is_required,
  }
}

/**
 * GET /api/admin/questions
 * 질문 목록 조회
 */
export const GET = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServiceRoleClient()

  const { searchParams } = new URL(request.url)
  const includeInactive = searchParams.get('include_inactive') === 'true'

  let query = supabase
    .from('custom_questions')
    .select('id, question_text, question_type, options, is_required, config, order_index, is_active, created_at, updated_at')
    .order('order_index', { ascending: true })

  // is_active 필터링 (기본: 활성화된 질문만)
  if (!includeInactive) {
    query = query.eq('is_active', true)
  }

  const { data: questions, error } = await query

  if (error) {
    console.error('Questions query error:', error)
    return NextResponse.json({ error: 'Failed to fetch questions' }, { status: 500 })
  }

  // 하위 호환성을 위해 config 필드 정규화
  const normalizedQuestions = questions?.map(normalizeQuestion) || []

  return NextResponse.json({
    success: true,
    questions: normalizedQuestions,
  })
})

/**
 * POST /api/admin/questions
 * 새 질문 생성
 */
export const POST = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServiceRoleClient()

  const body = await request.json()
  const { question_text, question_type, config, options, is_required, order_index, is_active } = body

  // 필수 필드 검증
  if (!question_text || !question_type) {
    return NextResponse.json(
      { error: 'Missing required fields: question_text, question_type' },
      { status: 400 }
    )
  }

  // question_type 검증
  if (!['text', 'number', 'date', 'select'].includes(question_type)) {
    return NextResponse.json(
      { error: 'Invalid question_type. Must be "text", "number", "date", or "select"' },
      { status: 400 }
    )
  }

  // config 구성 (새로운 방식 우선, 하위 호환성 유지)
  let finalConfig: AnyQuestionConfig = config || getDefaultConfig(question_type as QuestionType)

  // 하위 호환성: 기존 options, is_required 필드 처리
  if (!config) {
    finalConfig = {
      ...finalConfig,
      isRequired: is_required ?? false,
    }
    if (question_type === 'select' && options) {
      (finalConfig as SelectConfig).options = options
    }
  }

  // select 타입인 경우 options 필수 체크
  if (question_type === 'select') {
    const selectOptions = (finalConfig as SelectConfig).options
    if (!selectOptions || !Array.isArray(selectOptions) || selectOptions.length === 0) {
      return NextResponse.json(
        { error: 'Options array is required for select type questions' },
        { status: 400 }
      )
    }
  }

  // order_index가 없으면 마지막 순서로 설정
  let finalOrderIndex = order_index
  if (finalOrderIndex === undefined || finalOrderIndex === null) {
    const { data: lastQuestion } = await supabase
      .from('custom_questions')
      .select('order_index')
      .order('order_index', { ascending: false })
      .limit(1)
      .single()

    finalOrderIndex = lastQuestion ? (lastQuestion.order_index || 0) + 1 : 0
  }

  // 질문 생성
  const { data: question, error: createError } = await supabase
    .from('custom_questions')
    .insert({
      question_text,
      question_type,
      config: finalConfig,
      // 하위 호환성을 위해 기존 필드도 유지
      options: question_type === 'select' ? (finalConfig as SelectConfig).options : null,
      is_required: finalConfig.isRequired ?? false,
      order_index: finalOrderIndex,
      is_active: is_active ?? true,
    })
    .select()
    .single()

  if (createError) {
    console.error('Question creation error:', createError)
    return NextResponse.json({ error: 'Failed to create question' }, { status: 500 })
  }

  // 응답 정규화
  const normalizedQuestion = normalizeQuestion(question as RawQuestion)

  return NextResponse.json(
    {
      success: true,
      question: normalizedQuestion,
    },
    { status: 201 }
  )
})
