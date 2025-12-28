/**
 * Landing Section Toggle API Route
 *
 * PATCH: 섹션 is_active 토글
 *
 * SOLID 원칙 적용:
 * - S: 섹션 활성화 토글 전용
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import type { LandingSectionRow } from '@/types/landing-sections'

interface RouteParams {
  params: Promise<{ sectionKey: string }>
}

/**
 * PATCH /api/admin/landing-sections/[sectionKey]/toggle
 * 특정 섹션의 is_active 상태 토글
 *
 * 현재 is_active가 true면 false로, false면 true로 변경
 */
export const PATCH = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params', code: 'VALIDATION_ERROR' }, { status: 400 })
  }

  const { sectionKey } = await routeParams.params
  const supabase = await createServiceRoleClient()

  // 현재 섹션 상태 조회
  const { data: existingSection, error: fetchError } = await supabase
    .from('landing_sections')
    .select('id, section_key, is_active')
    .eq('section_key', sectionKey)
    .single()

  if (fetchError) {
    if (fetchError.code === 'PGRST116') {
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
        details: fetchError.message,
      },
      { status: 500 }
    )
  }

  if (!existingSection) {
    return NextResponse.json(
      {
        error: 'Section not found',
        code: 'NOT_FOUND',
      },
      { status: 404 }
    )
  }

  // is_active 상태 토글
  const newIsActive = !existingSection.is_active

  const { data: updatedSection, error: updateError } = await supabase
    .from('landing_sections')
    .update({ is_active: newIsActive })
    .eq('section_key', sectionKey)
    .select()
    .single()

  if (updateError) {
    console.error('Landing section toggle error:', updateError)
    return NextResponse.json(
      {
        error: 'Failed to toggle landing section',
        code: 'DB_UPDATE_ERROR',
        details: updateError.message,
      },
      { status: 500 }
    )
  }

  return NextResponse.json({
    data: updatedSection as LandingSectionRow,
    message: `Landing section ${newIsActive ? 'activated' : 'deactivated'} successfully`,
  })
})
