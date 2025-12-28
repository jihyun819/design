/**
 * Keyword Rules API Routes
 *
 * GET: 키워드 규칙 목록 조회
 * POST: 새 키워드 규칙 생성
 *
 * SOLID 원칙 적용:
 * - S: 키워드 규칙 CRUD 담당
 * - O: 새 필드 추가 시 기존 코드 수정 최소화
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

/**
 * GET /api/admin/keyword-rules
 * 키워드 규칙 목록을 priority DESC, created_at DESC 순으로 조회
 */
export const GET = withAdminAuth(async () => {
  const supabase = await createServiceRoleClient()

  // 키워드 규칙 목록 조회 - priority DESC, created_at DESC 정렬
  const { data: rules, error } = await supabase
    .from('keyword_rules')
    .select('*')
    .order('priority', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Keyword rules query error:', error)
    return NextResponse.json({ error: 'Failed to fetch keyword rules' }, { status: 500 })
  }

  return NextResponse.json({
    rules: rules || [],
  })
})

/**
 * POST /api/admin/keyword-rules
 * 새 키워드 규칙 생성
 *
 * Required fields:
 * - keyword: 키워드 (필수, 고유값)
 * - instruction: AI 지시문 (필수)
 *
 * Optional fields:
 * - priority: 우선순위 (기본값: 0)
 * - is_active: 활성 상태 (기본값: true)
 */
export const POST = withAdminAuth(async (request: NextRequest) => {
  const body = await request.json()
  const { keyword, instruction, priority, is_active } = body

  // 필수 필드 검증 - keyword
  if (!keyword || typeof keyword !== 'string' || keyword.trim() === '') {
    return NextResponse.json({ error: 'Keyword is required' }, { status: 400 })
  }

  // 필수 필드 검증 - instruction
  if (!instruction || typeof instruction !== 'string' || instruction.trim() === '') {
    return NextResponse.json({ error: 'Instruction is required' }, { status: 400 })
  }

  const supabase = await createServiceRoleClient()

  // 새 키워드 규칙 생성
  const { data: rule, error } = await supabase
    .from('keyword_rules')
    .insert({
      keyword: keyword.trim(),
      instruction: instruction.trim(),
      priority: priority ?? 0,
      is_active: is_active ?? true,
    })
    .select()
    .single()

  if (error) {
    console.error('Keyword rule insert error:', error)

    // PostgreSQL unique constraint violation (code 23505)
    if (error.code === '23505') {
      return NextResponse.json(
        { error: '이미 존재하는 키워드입니다' },
        { status: 409 }
      )
    }

    return NextResponse.json({ error: 'Failed to create keyword rule' }, { status: 500 })
  }

  return NextResponse.json(
    {
      success: true,
      rule,
    },
    { status: 201 }
  )
})
