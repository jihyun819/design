/**
 * Individual Landing Section API Routes
 *
 * GET: 특정 섹션 조회
 * PUT: 특정 섹션 수정
 * DELETE: 특정 섹션 비활성화 (소프트 삭제)
 *
 * SOLID 원칙 적용:
 * - S: 개별 랜딩 섹션 CRUD 담당
 * - O: 새 필드 추가 시 기존 코드 수정 최소화
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { validateSectionContent } from '@/lib/landing-sections/registry'
import type { LandingSectionRow } from '@/types/landing-sections'

interface RouteParams {
  params: Promise<{ sectionKey: string }>
}

/**
 * GET /api/admin/landing-sections/[sectionKey]
 * 특정 섹션 조회
 */
export const GET = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params', code: 'VALIDATION_ERROR' }, { status: 400 })
  }

  const { sectionKey } = await routeParams.params
  const supabase = await createServiceRoleClient()

  // 섹션 조회
  const { data: section, error } = await supabase
    .from('landing_sections')
    .select('*')
    .eq('section_key', sectionKey)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return NextResponse.json(
        {
          error: 'Section not found',
          code: 'NOT_FOUND',
        },
        { status: 404 }
      )
    }
    console.error('Landing section query error:', error)
    return NextResponse.json(
      {
        error: 'Failed to fetch landing section',
        code: 'DB_QUERY_ERROR',
        details: error.message,
      },
      { status: 500 }
    )
  }

  return NextResponse.json({
    data: section as LandingSectionRow,
  })
})

/**
 * PUT /api/admin/landing-sections/[sectionKey]
 * 특정 섹션 수정
 *
 * Body:
 * {
 *   content?: Record<string, unknown>
 *   section_title?: string
 *   is_active?: boolean
 * }
 */
export const PUT = withAdminAuth<RouteParams>(async (request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params', code: 'VALIDATION_ERROR' }, { status: 400 })
  }

  const { sectionKey } = await routeParams.params
  const body = await request.json()
  const { content, section_title, is_active } = body

  const supabase = await createServiceRoleClient()

  // 기존 섹션 확인
  const { data: existingSection, error: fetchError } = await supabase
    .from('landing_sections')
    .select('*')
    .eq('section_key', sectionKey)
    .single()

  if (fetchError || !existingSection) {
    if (fetchError?.code === 'PGRST116' || !existingSection) {
      return NextResponse.json(
        {
          error: 'Section not found',
          code: 'NOT_FOUND',
        },
        { status: 404 }
      )
    }
    console.error('Landing section fetch error:', fetchError)
    return NextResponse.json(
      {
        error: 'Failed to fetch landing section',
        code: 'DB_QUERY_ERROR',
        details: fetchError?.message,
      },
      { status: 500 }
    )
  }

  // 콘텐츠 유효성 검증
  if (content) {
    const isValid = validateSectionContent(existingSection.section_type, content)
    if (!isValid) {
      return NextResponse.json(
        {
          error: 'Invalid content structure for this section type',
          code: 'VALIDATION_ERROR',
          details: { section_type: existingSection.section_type },
        },
        { status: 400 }
      )
    }
  }

  // 업데이트할 필드 구성
  const updates: Partial<LandingSectionRow> = {}
  if (content !== undefined) updates.content = content
  if (section_title !== undefined) updates.section_title = section_title
  if (is_active !== undefined) updates.is_active = is_active

  // 업데이트할 필드가 없는 경우
  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      {
        error: 'No fields to update',
        code: 'VALIDATION_ERROR',
      },
      { status: 400 }
    )
  }

  // 섹션 업데이트
  const { data: updatedSection, error: updateError } = await supabase
    .from('landing_sections')
    .update(updates)
    .eq('section_key', sectionKey)
    .select()
    .single()

  if (updateError) {
    console.error('Landing section update error:', updateError)
    return NextResponse.json(
      {
        error: 'Failed to update landing section',
        code: 'DB_UPDATE_ERROR',
        details: updateError.message,
      },
      { status: 500 }
    )
  }

  return NextResponse.json({
    data: updatedSection as LandingSectionRow,
    message: 'Landing section updated successfully',
  })
})

/**
 * DELETE /api/admin/landing-sections/[sectionKey]
 * 특정 섹션 비활성화 (소프트 삭제)
 */
export const DELETE = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params', code: 'VALIDATION_ERROR' }, { status: 400 })
  }

  const { sectionKey } = await routeParams.params
  const supabase = await createServiceRoleClient()

  // 먼저 섹션 존재 여부 확인
  const { data: existingSection, error: fetchError } = await supabase
    .from('landing_sections')
    .select('id')
    .eq('section_key', sectionKey)
    .single()

  if (fetchError || !existingSection) {
    if (fetchError?.code === 'PGRST116' || !existingSection) {
      return NextResponse.json(
        {
          error: 'Section not found',
          code: 'NOT_FOUND',
        },
        { status: 404 }
      )
    }
  }

  // 소프트 삭제 (is_active = false)
  const { error } = await supabase
    .from('landing_sections')
    .update({ is_active: false })
    .eq('section_key', sectionKey)

  if (error) {
    console.error('Landing section delete error:', error)
    return NextResponse.json(
      {
        error: 'Failed to delete landing section',
        code: 'DB_UPDATE_ERROR',
        details: error.message,
      },
      { status: 500 }
    )
  }

  return NextResponse.json({
    data: null,
    message: 'Landing section deleted successfully',
  })
})
