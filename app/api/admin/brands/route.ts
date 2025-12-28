/**
 * 브랜드-카테고리 매핑 관리 API
 *
 * GET /api/admin/brands - 매핑 목록 조회
 * POST /api/admin/brands - 새 매핑 추가
 *
 * Clean Architecture 적용:
 * - withAdminAuth 미들웨어로 인증 처리
 * - validateBrandInput으로 입력 검증
 * - Supabase 직접 사용 (단순 CRUD)
 */

import { NextRequest, NextResponse } from 'next/server'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { validateBrandInput } from '@/lib/validators/brandValidator'

export const GET = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServerSupabaseClient()

  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')
  const showInactive = searchParams.get('showInactive') === 'true'

  let query = supabase
    .from('brand_category_mappings')
    .select('*')
    .order('brand_name', { ascending: true })

  if (category && category !== 'all') {
    query = query.eq('category', category)
  }

  if (!showInactive) {
    query = query.eq('is_active', true)
  }

  const { data, error } = await query

  if (error) {
    console.error('Fetch brands error:', error)
    return NextResponse.json({ error: '브랜드 목록 조회 실패' }, { status: 500 })
  }

  // 카테고리별 통계
  const stats = (data || []).reduce(
    (acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1
      return acc
    },
    {} as Record<string, number>
  )

  return NextResponse.json({
    success: true,
    brands: data || [],
    stats,
    total: data?.length || 0,
  })
})

export const POST = withAdminAuth(async (request: NextRequest) => {
  const body = await request.json()

  // Validator 사용
  const validation = validateBrandInput(body)
  if (validation.isErr()) {
    return NextResponse.json({ error: validation.getError() }, { status: 400 })
  }

  const input = validation.getValue()
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('brand_category_mappings')
    .insert({
      brand_name: input.brandName,
      brand_code: input.brandCode || null,
      category: input.category,
      is_active: true,
    })
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: '이미 등록된 브랜드입니다' }, { status: 409 })
    }
    console.error('Insert brand error:', error)
    return NextResponse.json({ error: '브랜드 등록 실패' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    brand: data,
  })
})