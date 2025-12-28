/**
 * 기프티쇼 상품 목록 조회 API
 *
 * GET /api/giftshop/products
 *
 * 인증 필수: 로그인된 사용자만 상품 목록 조회 가능
 * DB의 브랜드-카테고리 매핑을 사용하여 상품 분류
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getGiftishowProducts, GiftishowProduct } from '@/lib/apis/giftishowClient'
import { authOptions } from '@/lib/auth'
import { GiftCategory } from '@/types/giftshop'

// 브랜드-카테고리 매핑 캐시 (5분 TTL)
let brandCategoryCache: Map<string, GiftCategory> | null = null
let cacheTimestamp: number = 0
const CACHE_TTL = 5 * 60 * 1000 // 5분

// 상품 목록 캐시 (5분 TTL)
interface CachedProduct extends GiftishowProduct {
  pointCost: number
  category: GiftCategory
}
let productsCache: CachedProduct[] | null = null
let productsCacheTimestamp: number = 0
let isLoadingFullCache = false  // 전체 캐시 로딩 중 플래그

async function getBrandCategoryMap(supabase: ReturnType<typeof createServerSupabaseClient> extends Promise<infer T> ? T : never): Promise<Map<string, GiftCategory>> {
  const now = Date.now()

  // 캐시가 유효하면 반환
  if (brandCategoryCache && (now - cacheTimestamp) < CACHE_TTL) {
    return brandCategoryCache
  }

  // DB에서 매핑 조회
  const { data, error } = await supabase
    .from('brand_category_mappings')
    .select('brand_name, category')
    .eq('is_active', true)

  if (error) {
    console.error('Failed to fetch brand mappings:', error)
    // 에러 시 빈 맵 반환 (폴백으로 'etc' 사용)
    return new Map()
  }

  // 캐시 업데이트
  brandCategoryCache = new Map(
    (data || []).map((item) => [item.brand_name, item.category as GiftCategory])
  )
  cacheTimestamp = now

  return brandCategoryCache
}

// 상품에 카테고리 매핑 적용
function mapProductCategory(
  product: GiftishowProduct,
  brandMap: Map<string, GiftCategory>
): GiftCategory {
  // 1. brandName으로 직접 매핑
  if (product.brandName) {
    const category = brandMap.get(product.brandName)
    if (category) return category
  }

  // 2. goodsComName에서 브랜드 추출 시도
  if (product.goodsComName) {
    const category = brandMap.get(product.goodsComName)
    if (category) return category
  }

  // 3. 브랜드명 부분 일치 검색
  const searchText = product.brandName || product.goodsComName || ''
  const normalizedText = searchText.toLowerCase()

  for (const [brandName, category] of brandMap.entries()) {
    if (
      normalizedText.includes(brandName.toLowerCase()) ||
      brandName.toLowerCase().includes(normalizedText)
    ) {
      return category
    }
  }

  // 4. 매핑 없으면 기타
  return 'etc'
}

// 캐시된 상품 목록 조회 (점진적 로딩)
async function getCachedProducts(
  brandMap: Map<string, GiftCategory>,
  quickLoad = false  // true면 50개만 빠르게 로드
): Promise<CachedProduct[]> {
  const now = Date.now()

  // 캐시가 유효하면 반환
  if (productsCache && (now - productsCacheTimestamp) < CACHE_TTL) {
    return productsCache
  }

  // 캐시가 없고 quickLoad면 50개만 빠르게 로드
  if (quickLoad && !productsCache && !isLoadingFullCache) {
    const quickResult = await getGiftishowProducts(1, 50)

    if (quickResult.success && quickResult.products) {
      const quickProducts = quickResult.products.map((product) => ({
        ...product,
        pointCost: Math.round(product.salePrice * 1.2),
        category: mapProductCategory(product, brandMap),
      }))

      // 백그라운드에서 전체 로드 시작
      loadFullCacheInBackground(brandMap)

      return quickProducts
    }
  }

  // 전체 캐시가 로딩 중이면 현재 캐시 또는 빈 배열 반환
  if (isLoadingFullCache && productsCache) {
    return productsCache
  }

  // 기프티쇼 API에서 전체 상품 조회
  const result = await getGiftishowProducts(1, 500)

  if (!result.success || !result.products) {
    // 캐시가 있으면 만료되었어도 반환 (폴백)
    if (productsCache) return productsCache
    return []
  }

  // 포인트 비용 계산 및 카테고리 매핑 적용
  productsCache = result.products.map((product) => ({
    ...product,
    pointCost: Math.round(product.salePrice * 1.2),
    category: mapProductCategory(product, brandMap),
  }))
  productsCacheTimestamp = now

  return productsCache
}

// 백그라운드에서 전체 캐시 로드
async function loadFullCacheInBackground(brandMap: Map<string, GiftCategory>) {
  if (isLoadingFullCache) return

  isLoadingFullCache = true
  try {
    const result = await getGiftishowProducts(1, 500)

    if (result.success && result.products) {
      productsCache = result.products.map((product) => ({
        ...product,
        pointCost: Math.round(product.salePrice * 1.2),
        category: mapProductCategory(product, brandMap),
      }))
      productsCacheTimestamp = Date.now()
    }
  } catch (error) {
    console.error('Background cache load failed:', error)
  } finally {
    isLoadingFullCache = false
  }
}

export async function GET(request: NextRequest) {
  try {
    // 페이지네이션 파라미터 추출
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const category = searchParams.get('category') || 'all'
    const search = searchParams.get('search') || ''

    // 페이지/리밋 검증
    const validPage = Math.max(1, page)
    const validLimit = Math.min(Math.max(1, limit), 50) // 최대 50개

    // 인증 체크 (NextAuth 또는 Supabase)
    const nextAuthSession = await getServerSession(authOptions)
    const supabase = await createServerSupabaseClient()
    const { data: { session: supabaseSession } } = await supabase.auth.getSession()

    if (!nextAuthSession?.user && !supabaseSession?.user) {
      return NextResponse.json(
        { error: '로그인이 필요합니다' },
        { status: 401 }
      )
    }

    // DB에서 브랜드-카테고리 매핑 조회
    const brandMap = await getBrandCategoryMap(supabase)

    // 기프티쇼 API에서 상품 목록 조회 (전체 조회 후 서버에서 필터링/페이징)
    // 첫 페이지이고 특정 카테고리면 빠른 로딩 모드 사용
    const quickLoad = validPage === 1 && category !== 'all'
    const allProducts = await getCachedProducts(brandMap, quickLoad)

    // 서버 사이드 필터링
    let filteredProducts = allProducts

    // 카테고리 필터
    if (category !== 'all') {
      filteredProducts = filteredProducts.filter((p) => p.category === category)
    }

    // 검색어 필터
    if (search) {
      const searchLower = search.toLowerCase()
      filteredProducts = filteredProducts.filter(
        (p) =>
          p.goodsName.toLowerCase().includes(searchLower) ||
          (p.brandName && p.brandName.toLowerCase().includes(searchLower))
      )
    }

    // 페이지네이션 적용
    const totalCount = filteredProducts.length
    const totalPages = Math.ceil(totalCount / validLimit)
    const startIndex = (validPage - 1) * validLimit
    const paginatedProducts = filteredProducts.slice(startIndex, startIndex + validLimit)

    return NextResponse.json({
      success: true,
      products: paginatedProducts,
      pagination: {
        page: validPage,
        limit: validLimit,
        totalCount,
        totalPages,
        hasMore: validPage < totalPages,
      },
    })
  } catch (error) {
    console.error('Get products error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

