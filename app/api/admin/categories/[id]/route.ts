/**
 * Categories [id] API Routes
 *
 * PUT: 상품 수정
 * DELETE: 상품 삭제
 *
 * SOLID 원칙 적용:
 * - S: 개별 상품 수정/삭제 담당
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
 * PUT /api/admin/categories/[id]
 * 상품 정보 수정
 *
 * Optional fields (모두 선택적):
 * - name: 상품 이름
 * - description: 설명
 * - icon_url: 아이콘 URL
 * - display_order: 표시 순서
 * - is_active: 활성 상태
 * - price: 정가
 * - discount_price: 할인가
 * - timer_duration_minutes: 타이머 지속 시간
 * - is_featured: 메인 상품 여부
 */
export const PUT = withAdminAuth<RouteParams>(async (request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { id } = await routeParams.params

  // ID 검증
  if (!id || id.trim() === '') {
    return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
  }

  const body = await request.json()
  const {
    name,
    description,
    icon_url,
    display_order,
    is_active,
    price,
    discount_price,
    timer_duration_minutes,
    is_featured
  } = body

  // 업데이트할 필드만 포함하는 객체 생성
  const updateData: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }

  if (name !== undefined) updateData.name = name
  if (description !== undefined) updateData.description = description
  if (icon_url !== undefined) updateData.icon_url = icon_url
  if (display_order !== undefined) updateData.display_order = display_order
  if (is_active !== undefined) updateData.is_active = is_active
  if (price !== undefined) updateData.price = price
  if (discount_price !== undefined) updateData.discount_price = discount_price
  if (timer_duration_minutes !== undefined) updateData.timer_duration_minutes = timer_duration_minutes
  if (is_featured !== undefined) updateData.is_featured = is_featured

  const supabase = await createServiceRoleClient()

  // is_featured가 true인 경우 다른 상품들의 is_featured를 false로 변경
  if (is_featured === true) {
    await supabase
      .from('product_categories')
      .update({ is_featured: false })
      .neq('id', id)
      .eq('is_featured', true)
  }

  // 상품 업데이트
  const { data: category, error } = await supabase
    .from('product_categories')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Product update error:', error)
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 })
  }

  if (!category) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 })
  }

  return NextResponse.json({
    success: true,
    category,
  })
})

/**
 * DELETE /api/admin/categories/[id]
 * 상품 삭제
 */
export const DELETE = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { id } = await routeParams.params

  // ID 검증
  if (!id || id.trim() === '') {
    return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
  }

  const supabase = await createServiceRoleClient()

  // 상품 삭제
  const { error } = await supabase
    .from('product_categories')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Product delete error:', error)
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
  })
})
