/**
 * 기프티쇼 브랜드 동기화 API
 *
 * POST /api/admin/brands/sync - 기프티쇼 API에서 브랜드 목록 동기화
 * GET /api/admin/brands/sync - 동기화 로그 조회
 *
 * Clean Architecture 적용:
 * - withAdminAuth 미들웨어로 인증 처리
 * - Supabase 직접 사용 (외부 API 연동)
 */

import { NextResponse } from 'next/server'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getGiftishowBrands, getGiftishowProducts } from '@/lib/apis/giftishowClient'

// 브랜드명 정규화 (공백 제거)
function normalizeBrandName(name: string): string {
  return name.trim()
}

export const POST = withAdminAuth(async () => {
  const supabase = await createServerSupabaseClient()
  const syncResults = {
    newBrands: [] as string[],
    existingBrands: [] as string[],
    errors: [] as string[],
  }

  // 1. 기프티쇼 브랜드 API 호출
  console.log('[Sync] Fetching brands from Giftishow API...')
  const brandsResult = await getGiftishowBrands()

  // 2. 상품 API에서 브랜드 추출 (브랜드 API가 실패하거나 데이터가 부족할 경우 대비)
  console.log('[Sync] Fetching products for brand extraction...')
  const productsResult = await getGiftishowProducts(1, 500)

  // 브랜드 이름 수집 (중복 제거)
  const brandSet = new Set<string>()

  // 브랜드 API 데이터
  if (brandsResult.success && brandsResult.brands) {
    brandsResult.brands.forEach((brand: { brandName?: string }) => {
      if (brand.brandName) {
        brandSet.add(normalizeBrandName(brand.brandName))
      }
    })
  }

  // 상품 API에서 브랜드명 추출
  if (productsResult.success && productsResult.products) {
    productsResult.products.forEach((product) => {
      if (product.brandName) {
        brandSet.add(normalizeBrandName(product.brandName))
      }
    })
  }

  console.log(`[Sync] Found ${brandSet.size} unique brands`)

  // 3. 기존 브랜드 목록 조회
  const { data: existingBrands } = await supabase
    .from('brand_category_mappings')
    .select('brand_name')

  const existingBrandNames = new Set(existingBrands?.map((b) => b.brand_name) || [])

  // 4. 새 브랜드 추가 (카테고리는 'etc'로 기본 설정)
  const newBrandsToInsert: { brand_name: string; category: string; is_active: boolean }[] = []

  brandSet.forEach((brandName) => {
    if (!existingBrandNames.has(brandName)) {
      newBrandsToInsert.push({
        brand_name: brandName,
        category: 'etc', // 기본 카테고리 - 관리자가 나중에 수정
        is_active: true,
      })
      syncResults.newBrands.push(brandName)
    } else {
      syncResults.existingBrands.push(brandName)
    }
  })

  // 5. 새 브랜드 일괄 추가
  if (newBrandsToInsert.length > 0) {
    const { error: insertError } = await supabase
      .from('brand_category_mappings')
      .insert(newBrandsToInsert)

    if (insertError) {
      console.error('[Sync] Insert error:', insertError)
      syncResults.errors.push(`브랜드 추가 실패: ${insertError.message}`)
    }
  }

  // 6. 동기화 로그 기록
  await supabase.from('brand_sync_logs').insert({
    sync_type: 'manual',
    brands_synced: syncResults.newBrands.length,
    brands_updated: 0,
    status: syncResults.errors.length > 0 ? 'partial' : 'success',
    details: {
      newBrands: syncResults.newBrands,
      existingCount: syncResults.existingBrands.length,
      errors: syncResults.errors,
    },
  })

  return NextResponse.json({
    success: true,
    message: `동기화 완료: ${syncResults.newBrands.length}개 신규 브랜드 추가`,
    results: {
      newBrands: syncResults.newBrands,
      newCount: syncResults.newBrands.length,
      existingCount: syncResults.existingBrands.length,
      totalBrands: brandSet.size,
      errors: syncResults.errors,
    },
  })
})

// GET: 동기화 로그 조회
export const GET = withAdminAuth(async () => {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('brand_sync_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(10)

  if (error) {
    console.error('Fetch sync logs error:', error)
    return NextResponse.json({ error: '동기화 로그 조회 실패' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    logs: data || [],
  })
})
