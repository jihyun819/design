/**
 * Landing Sections API Routes
 *
 * GET: 모든 랜딩 섹션 목록 조회
 * POST: 새 섹션 생성
 *
 * SOLID 원칙 적용:
 * - S: 랜딩 섹션 CRUD 담당
 * - O: 새 필드 추가 시 기존 코드 수정 최소화
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import type { LandingSectionRow } from '@/types/landing-sections'

/**
 * GET /api/admin/landing-sections
 * 랜딩 섹션 목록을 display_order 순으로 조회
 */
export const GET = withAdminAuth(async () => {
  const supabase = await createServiceRoleClient()

  // 모든 섹션 조회 (display_order 순)
  const { data: sections, error } = await supabase
    .from('landing_sections')
    .select('*')
    .order('display_order', { ascending: true })

  if (error) {
    console.error('Landing sections query error:', error)
    return NextResponse.json(
      {
        error: 'Failed to fetch landing sections',
        code: 'DB_QUERY_ERROR',
        details: error.message,
      },
      { status: 500 }
    )
  }

  return NextResponse.json({
    data: sections as LandingSectionRow[],
    total: sections?.length || 0,
  })
})

/**
 * POST /api/admin/landing-sections
 * 새 섹션 생성
 *
 * Required fields:
 * - section_key: 섹션 고유 키 (필수)
 * - section_title: 관리자 UI 표시명 (필수)
 * - section_type: 섹션 타입 (필수)
 * - content: JSONB 콘텐츠 (필수)
 *
 * Optional fields:
 * - section_description: 섹션 설명
 * - display_order: 표시 순서 (기본값: 0)
 * - is_active: 활성 상태 (기본값: true)
 * - is_editable: 편집 가능 여부 (기본값: true)
 */
export const POST = withAdminAuth(async (request: NextRequest) => {
  const body = await request.json()
  const {
    section_key,
    section_title,
    section_type,
    section_description,
    content,
    display_order,
    is_active = true,
    is_editable = true,
  } = body

  // 필수 필드 검증
  if (!section_key || typeof section_key !== 'string' || section_key.trim() === '') {
    return NextResponse.json(
      {
        error: 'Section key is required',
        code: 'VALIDATION_ERROR',
      },
      { status: 400 }
    )
  }

  if (!section_title || typeof section_title !== 'string' || section_title.trim() === '') {
    return NextResponse.json(
      {
        error: 'Section title is required',
        code: 'VALIDATION_ERROR',
      },
      { status: 400 }
    )
  }

  if (!section_type || typeof section_type !== 'string') {
    return NextResponse.json(
      {
        error: 'Section type is required',
        code: 'VALIDATION_ERROR',
      },
      { status: 400 }
    )
  }

  if (!content || typeof content !== 'object') {
    return NextResponse.json(
      {
        error: 'Content is required and must be an object',
        code: 'VALIDATION_ERROR',
      },
      { status: 400 }
    )
  }

  const supabase = await createServiceRoleClient()

  // 새 섹션 생성
  const { data: section, error } = await supabase
    .from('landing_sections')
    .insert({
      section_key: section_key.trim(),
      section_title: section_title.trim(),
      section_type,
      section_description: section_description || null,
      content,
      display_order: display_order ?? 0,
      is_active,
      is_editable,
    })
    .select()
    .single()

  if (error) {
    // 중복 키 에러 처리
    if (error.code === '23505') {
      return NextResponse.json(
        {
          error: 'Section key already exists',
          code: 'DUPLICATE_KEY',
        },
        { status: 409 }
      )
    }

    console.error('Landing section insert error:', error)
    return NextResponse.json(
      {
        error: 'Failed to create landing section',
        code: 'DB_INSERT_ERROR',
        details: error.message,
      },
      { status: 500 }
    )
  }

  return NextResponse.json(
    {
      data: section as LandingSectionRow,
      message: 'Landing section created successfully',
    },
    { status: 201 }
  )
})
