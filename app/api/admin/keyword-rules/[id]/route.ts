/**
 * Keyword Rules [id] API Routes
 *
 * PUT: 키워드 규칙 수정
 * DELETE: 키워드 규칙 삭제
 *
 * SOLID 원칙 적용:
 * - S: 개별 키워드 규칙 수정/삭제 담당
 * - O: 새 필드 추가 시 기존 코드 수정 최소화
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

interface RouteParams {
  params: Promise<{ id: string }>
}

/**
 * PUT /api/admin/keyword-rules/[id]
 * 키워드 규칙 정보 수정
 *
 * Optional fields (모두 선택적):
 * - keyword: 키워드
 * - instruction: AI 지시문
 * - priority: 우선순위
 * - is_active: 활성 상태
 */
export const PUT = withAdminAuth<RouteParams>(async (request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { id } = await routeParams.params

  // ID 검증
  if (!id || id.trim() === '') {
    return NextResponse.json({ error: 'Keyword rule ID is required' }, { status: 400 })
  }

  const body = await request.json()
  const { keyword, instruction, priority, is_active } = body

  // 업데이트할 필드만 포함하는 객체 생성
  const updateData: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }

  if (keyword !== undefined) updateData.keyword = keyword
  if (instruction !== undefined) updateData.instruction = instruction
  if (priority !== undefined) updateData.priority = priority
  if (is_active !== undefined) updateData.is_active = is_active

  const supabase = await createServiceRoleClient()

  // 키워드 규칙 업데이트
  const { data: rule, error } = await supabase
    .from('keyword_rules')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Keyword rule update error:', error)

    // PostgreSQL unique constraint violation (code 23505)
    if (error.code === '23505') {
      return NextResponse.json(
        { error: '이미 존재하는 키워드입니다' },
        { status: 409 }
      )
    }

    return NextResponse.json({ error: 'Failed to update keyword rule' }, { status: 500 })
  }

  if (!rule) {
    return NextResponse.json({ error: 'Keyword rule not found' }, { status: 404 })
  }

  return NextResponse.json({
    success: true,
    rule,
  })
})

/**
 * DELETE /api/admin/keyword-rules/[id]
 * 키워드 규칙 삭제
 */
export const DELETE = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { id } = await routeParams.params

  // ID 검증
  if (!id || id.trim() === '') {
    return NextResponse.json({ error: 'Keyword rule ID is required' }, { status: 400 })
  }

  const supabase = await createServiceRoleClient()

  // 키워드 규칙 삭제
  const { error } = await supabase
    .from('keyword_rules')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Keyword rule delete error:', error)
    return NextResponse.json({ error: 'Failed to delete keyword rule' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
  })
})
