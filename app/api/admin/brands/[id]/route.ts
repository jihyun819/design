/**
 * 브랜드-카테고리 매핑 상세 API
 *
 * PUT /api/admin/brands/[id] - 매핑 수정
 * DELETE /api/admin/brands/[id] - 매핑 삭제
 *
 * Clean Architecture 적용:
 * - withAdminAuth 미들웨어로 인증 처리
 * - validateBrandUpdateInput으로 입력 검증
 * - Supabase 직접 사용 (단순 CRUD)
 */

import { NextRequest, NextResponse } from 'next/server'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { validateBrandUpdateInput } from '@/lib/validators/brandValidator'

interface RouteParams {
  params: Promise<{ id: string }>
}

export const PUT = withAdminAuth(async (request: NextRequest, _context, routeParams?: RouteParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { id } = await routeParams.params
  const body = await request.json()

  // Validator 사용
  const validation = validateBrandUpdateInput(body)
  if (validation.isErr()) {
    return NextResponse.json({ error: validation.getError() }, { status: 400 })
  }

  const input = validation.getValue()
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('brand_category_mappings')
    .update({
      brand_name: input.brandName,
      brand_code: input.brandCode || null,
      category: input.category,
      is_active: input.isActive,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: '이미 등록된 브랜드명입니다' }, { status: 409 })
    }
    console.error('Update brand error:', error)
    return NextResponse.json({ error: '브랜드 수정 실패' }, { status: 500 })
  }

  if (!data) {
    return NextResponse.json({ error: '브랜드를 찾을 수 없습니다' }, { status: 404 })
  }

  return NextResponse.json({
    success: true,
    brand: data,
  })
})

export const DELETE = withAdminAuth(async (_request: NextRequest, _context, routeParams?: RouteParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { id } = await routeParams.params
  const supabase = await createServerSupabaseClient()

  // 실제 삭제 대신 비활성화 처리 (soft delete)
  const { data, error } = await supabase
    .from('brand_category_mappings')
    .update({
      is_active: false,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Delete brand error:', error)
    return NextResponse.json({ error: '브랜드 삭제 실패' }, { status: 500 })
  }

  if (!data) {
    return NextResponse.json({ error: '브랜드를 찾을 수 없습니다' }, { status: 404 })
  }

  return NextResponse.json({
    success: true,
    message: '브랜드가 비활성화되었습니다',
  })
})