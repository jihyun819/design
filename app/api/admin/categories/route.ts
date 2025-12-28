/**
 * Categories API Routes
 *
 * GET: 카테고리 목록 조회
 * POST: 새 카테고리 생성
 *
 * SOLID 원칙 적용:
 * - S: 카테고리 CRUD 담당
 * - O: 새 필드 추가 시 기존 코드 수정 최소화
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

/**
 * GET /api/admin/categories
 * 카테고리 목록을 display_order 순으로 조회
 */
export const GET = withAdminAuth(async () => {
  const supabase = await createServiceRoleClient()

  // 카테고리 목록 조회 - display_order 기준 오름차순 정렬
  const { data: categories, error } = await supabase
    .from('product_categories')
    .select('*')
    .order('display_order', { ascending: true })

  if (error) {
    console.error('Categories query error:', error)
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 })
  }

  return NextResponse.json({
    categories: categories || [],
  })
})

/**
 * POST /api/admin/categories
 * 새 상품 생성
 *
 * Required fields:
 * - name: 상품 이름 (필수)
 * - price: 정가 (필수)
 *
 * Optional fields:
 * - description: 설명
 * - icon_url: 아이콘 URL
 * - display_order: 표시 순서 (기본값: 0)
 * - is_active: 활성 상태 (기본값: true)
 * - discount_price: 할인가
 * - timer_duration_minutes: 타이머 지속 시간 (기본값: 60)
 * - is_featured: 메인 상품 여부 (기본값: false)
 */
export const POST = withAdminAuth(async (request: NextRequest) => {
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

  // 필수 필드 검증
  if (!name || typeof name !== 'string' || name.trim() === '') {
    return NextResponse.json({ error: 'Product name is required' }, { status: 400 })
  }

  if (price === undefined || price === null || typeof price !== 'number' || price < 0) {
    return NextResponse.json({ error: 'Valid price is required' }, { status: 400 })
  }

  const supabase = await createServiceRoleClient()

  // is_featured가 true인 경우 다른 상품들의 is_featured를 false로 변경
  if (is_featured === true) {
    await supabase
      .from('product_categories')
      .update({ is_featured: false })
      .eq('is_featured', true)
  }

  // 새 상품 생성
  const { data: category, error } = await supabase
    .from('product_categories')
    .insert({
      name: name.trim(),
      description: description || null,
      icon_url: icon_url || null,
      display_order: display_order ?? 0,
      is_active: is_active ?? true,
      price: price,
      discount_price: discount_price || null,
      timer_duration_minutes: timer_duration_minutes ?? 60,
      is_featured: is_featured ?? false,
    })
    .select()
    .single()

  if (error) {
    console.error('Product insert error:', error)
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
  }

  return NextResponse.json(
    {
      success: true,
      category,
    },
    { status: 201 }
  )
})
