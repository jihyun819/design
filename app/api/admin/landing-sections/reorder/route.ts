/**
 * Landing Sections Reorder API Route
 *
 * POST: 섹션 순서 일괄 변경
 *
 * SOLID 원칙 적용:
 * - S: 섹션 순서 변경 전용
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import type { LandingSectionRow } from '@/types/landing-sections'

/**
 * 순서 변경 요청 아이템 타입
 */
interface OrderItem {
  section_key: string
  display_order: number
}

/**
 * POST /api/admin/landing-sections/reorder
 * 섹션 순서 일괄 변경
 *
 * Body:
 * {
 *   orders: [
 *     { section_key: 'hero', display_order: 1 },
 *     { section_key: 'empathy', display_order: 2 },
 *     ...
 *   ]
 * }
 */
export const POST = withAdminAuth(async (request: NextRequest) => {
  const body = await request.json()
  const { orders } = body

  // 필수 필드 검증
  if (!orders || !Array.isArray(orders) || orders.length === 0) {
    return NextResponse.json(
      {
        error: 'Orders array is required and must not be empty',
        code: 'VALIDATION_ERROR',
      },
      { status: 400 }
    )
  }

  // 각 아이템 유효성 검증
  for (const item of orders) {
    if (!item.section_key || typeof item.section_key !== 'string') {
      return NextResponse.json(
        {
          error: 'Each order item must have a valid section_key',
          code: 'VALIDATION_ERROR',
          details: { invalidItem: item },
        },
        { status: 400 }
      )
    }

    if (typeof item.display_order !== 'number' || item.display_order < 0) {
      return NextResponse.json(
        {
          error: 'Each order item must have a valid display_order (non-negative number)',
          code: 'VALIDATION_ERROR',
          details: { invalidItem: item },
        },
        { status: 400 }
      )
    }
  }

  const supabase = await createServiceRoleClient()

  // 중복 체크: 같은 display_order 값이 있는지 확인
  const displayOrders = orders.map((item: OrderItem) => item.display_order)
  const uniqueDisplayOrders = new Set(displayOrders)
  if (displayOrders.length !== uniqueDisplayOrders.size) {
    return NextResponse.json(
      {
        error: 'Duplicate display_order values are not allowed',
        code: 'VALIDATION_ERROR',
      },
      { status: 400 }
    )
  }

  // 모든 섹션 키가 존재하는지 확인
  const sectionKeys = orders.map((item: OrderItem) => item.section_key)
  const { data: existingSections, error: fetchError } = await supabase
    .from('landing_sections')
    .select('section_key')
    .in('section_key', sectionKeys)

  if (fetchError) {
    console.error('Failed to fetch sections for reorder:', fetchError)
    return NextResponse.json(
      {
        error: 'Failed to validate section keys',
        code: 'DB_QUERY_ERROR',
        details: fetchError.message,
      },
      { status: 500 }
    )
  }

  const existingKeys = new Set(existingSections?.map((s) => s.section_key) || [])
  const invalidKeys = sectionKeys.filter((key: string) => !existingKeys.has(key))

  if (invalidKeys.length > 0) {
    return NextResponse.json(
      {
        error: 'Some section keys do not exist',
        code: 'NOT_FOUND',
        details: { invalidKeys },
      },
      { status: 404 }
    )
  }

  // 순서 일괄 업데이트 (트랜잭션처럼 처리하기 위해 개별 업데이트 병렬 실행)
  const updatePromises = orders.map((item: OrderItem) =>
    supabase
      .from('landing_sections')
      .update({ display_order: item.display_order })
      .eq('section_key', item.section_key)
  )

  const results = await Promise.all(updatePromises)

  // 에러 체크
  const errors = results.filter((result) => result.error)
  if (errors.length > 0) {
    console.error('Some section reorder updates failed:', errors)
    return NextResponse.json(
      {
        error: 'Failed to reorder some sections',
        code: 'PARTIAL_UPDATE_ERROR',
        details: { failedCount: errors.length, totalCount: orders.length },
      },
      { status: 500 }
    )
  }

  // 업데이트된 섹션 목록 조회
  const { data: updatedSections, error: queryError } = await supabase
    .from('landing_sections')
    .select('*')
    .order('display_order', { ascending: true })

  if (queryError) {
    console.error('Failed to fetch updated sections:', queryError)
    // 업데이트는 성공했지만 조회 실패
    return NextResponse.json({
      data: null,
      message: 'Sections reordered successfully, but failed to fetch updated list',
    })
  }

  return NextResponse.json({
    data: updatedSections as LandingSectionRow[],
    message: `Successfully reordered ${orders.length} sections`,
  })
})
