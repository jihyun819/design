/**
 * Questions [questionId] API Routes
 *
 * GET: 특정 질문 조회
 * PUT: 질문 수정
 * DELETE: 질문 삭제 (소프트 삭제)
 *
 * SOLID 원칙 적용:
 * - S: 개별 질문 CRUD 담당
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { getDefaultConfig } from '@/types/question'
import type { QuestionType, AnyQuestionConfig, SelectConfig, CustomQuestion } from '@/types/question'

interface RouteParams {
  params: Promise<{ questionId: string }>
}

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

// 업데이트 데이터 타입
interface QuestionUpdateData {
  updated_at: string
  question_text?: string
  question_type?: QuestionType
  config?: AnyQuestionConfig
  options?: string[] | null
  is_required?: boolean
  order_index?: number
  is_active?: boolean
}

// 기존 데이터와 새 config 필드 병합 (하위 호환성)
function normalizeQuestion(question: RawQuestion): CustomQuestion {
  let config: AnyQuestionConfig
  if (!question.config || Object.keys(question.config).length === 0) {
    const defaultConfig = getDefaultConfig(question.question_type as QuestionType)
    config = {
      ...defaultConfig,
      isRequired: question.is_required ?? false,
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
 * GET /api/admin/questions/[questionId]
 * 특정 질문 조회
 */
export const GET = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { questionId } = await routeParams.params
  const supabase = await createServiceRoleClient()

  const { data: question, error } = await supabase
    .from('custom_questions')
    .select('*')
    .eq('id', questionId)
    .single()

  if (error) {
    console.error('Question query error:', error)
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Failed to fetch question' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    question: normalizeQuestion(question),
  })
})

/**
 * PUT /api/admin/questions/[questionId]
 * 질문 수정
 */
export const PUT = withAdminAuth<RouteParams>(async (request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { questionId } = await routeParams.params
  const supabase = await createServiceRoleClient()
  const body = await request.json()
  const { question_text, question_type, config, options, is_required, order_index, is_active } = body

  // 질문 존재 확인
  const { data: existingQuestion, error: checkError } = await supabase
    .from('custom_questions')
    .select('id, question_type, config')
    .eq('id', questionId)
    .single()

  if (checkError || !existingQuestion) {
    return NextResponse.json({ error: 'Question not found' }, { status: 404 })
  }

  // 업데이트 데이터 준비
  const updateData: QuestionUpdateData = {
    updated_at: new Date().toISOString(),
  }

  if (question_text !== undefined) updateData.question_text = question_text
  if (question_type !== undefined) {
    if (!['text', 'number', 'date', 'select'].includes(question_type)) {
      return NextResponse.json(
        { error: 'Invalid question_type. Must be "text", "number", "date", or "select"' },
        { status: 400 }
      )
    }
    updateData.question_type = question_type
  }

  // config 업데이트 (새로운 방식)
  if (config !== undefined) {
    updateData.config = config
    // 하위 호환성을 위해 기존 필드도 동기화
    if (config.isRequired !== undefined) {
      updateData.is_required = config.isRequired
    }
    if (config.options !== undefined) {
      updateData.options = config.options
    }
  } else if (options !== undefined || is_required !== undefined) {
    // 하위 호환성: 기존 방식으로 업데이트
    const finalQuestionType = question_type || existingQuestion.question_type
    const existingConfig = existingQuestion.config || getDefaultConfig(finalQuestionType as QuestionType)

    const newConfig = { ...existingConfig }

    if (is_required !== undefined) {
      newConfig.isRequired = is_required
      updateData.is_required = is_required
    }

    if (options !== undefined) {
      if (finalQuestionType === 'select') {
        if (!Array.isArray(options) || options.length === 0) {
          return NextResponse.json(
            { error: 'Options array is required for select type questions' },
            { status: 400 }
          )
        }
        (newConfig as SelectConfig).options = options
        updateData.options = options
      } else {
        updateData.options = null
      }
    }

    updateData.config = newConfig
  }

  // select 타입 검증
  const finalQuestionType = question_type || existingQuestion.question_type
  if (finalQuestionType === 'select') {
    const finalConfig = updateData.config || existingQuestion.config
    const selectOptions = finalConfig?.options || updateData.options
    if (!selectOptions || !Array.isArray(selectOptions) || selectOptions.length === 0) {
      return NextResponse.json(
        { error: 'Options array is required for select type questions' },
        { status: 400 }
      )
    }
  }

  if (order_index !== undefined) updateData.order_index = order_index
  if (is_active !== undefined) updateData.is_active = is_active

  // 질문 업데이트
  const { data: question, error: updateError } = await supabase
    .from('custom_questions')
    .update(updateData)
    .eq('id', questionId)
    .select()
    .single()

  if (updateError) {
    console.error('Question update error:', updateError)
    return NextResponse.json({ error: 'Failed to update question' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    question: normalizeQuestion(question),
  })
})

/**
 * DELETE /api/admin/questions/[questionId]
 * 질문 삭제 (소프트 삭제)
 */
export const DELETE = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { questionId } = await routeParams.params
  const supabase = await createServiceRoleClient()

  // 질문 존재 확인
  const { data: existingQuestion, error: checkError } = await supabase
    .from('custom_questions')
    .select('id')
    .eq('id', questionId)
    .single()

  if (checkError || !existingQuestion) {
    return NextResponse.json({ error: 'Question not found' }, { status: 404 })
  }

  // 소프트 삭제 (is_active = false)
  const { error: deleteError } = await supabase
    .from('custom_questions')
    .update({
      is_active: false,
      updated_at: new Date().toISOString(),
    })
    .eq('id', questionId)

  if (deleteError) {
    console.error('Question delete error:', deleteError)
    return NextResponse.json({ error: 'Failed to delete question' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    message: 'Question deleted successfully',
  })
})
