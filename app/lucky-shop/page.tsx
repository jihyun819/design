'use client'

/**
 * 럭키상점 페이지
 *
 * /lucky-shop
 *
 * Features:
 * - 오행(木火土金水) 탭 필터
 * - 나이대별 필터
 * - 트렌드/핫딜 섹션
 * - 상품 카드 (제휴 링크)
 * - 럭키베리 다크 테마
 */

import { PageHeader } from '@/components/layout/PageHeader'
import {
  OhaengTabs,
  AgeGroupFilter,
  LuckyShopProductCard,
  LuckyShopProductCardSkeleton,
} from '@/components/lucky-shop'
import {
  ShoppingBag,
  Flame,
  TrendingUp,
  Sparkles,
  Star,
  ChevronRight,
  Package,
} from 'lucide-react'

// Hooks
import {
  useProducts,
  useProductFilter,
  useScrollToProducts,
} from '@/hooks/lucky-shop'

// Constants
import { MOCK_PRODUCTS } from '@/constants/lucky-shop'

export default function LuckyShopPage() {
  // 상품 데이터 로딩
  const { isLoading, products } = useProducts({
    fallbackData: MOCK_PRODUCTS,
  })

  // 필터 상태 및 로직
  const {
    selectedOhaeng,
    selectedAgeGroup,
    viewMode,
    filteredProducts,
    hotDealProducts,
    trendingProducts,
    hasActiveFilters,
    setSelectedOhaeng,
    setSelectedAgeGroup,
    setViewMode,
    resetFilters,
  } = useProductFilter({ products })

  // 스크롤 제어
  const { productListRef, handleViewAll } = useScrollToProducts()

  return (
    <div className="min-h-screen bg-[#0D0D1A]">
      {/* 모바일 비율 컨테이너 */}
      <div className="flex justify-center">
        <div className="w-full max-w-md bg-[#0F0F1A] relative min-h-screen">
          <PageHeader />
          {/* 배경 효과 */}
          <div className="absolute inset-0 stars-bg opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />

          <main className="px-4 py-6 relative z-10">
            {/* 페이지 타이틀 */}
            <div className="flex items-center gap-3 mb-4">
              <div className="size-10 rounded-full bg-gradient-to-br from-[#C5A572] to-[#D4B896] flex items-center justify-center">
                <ShoppingBag className="size-5 text-[#1A1A2E]" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#F5EFE6] font-serif-heading">
                  럭키상점
                </h1>
                <p className="text-xs text-[#9B9BAB]">
                  나에게 맞는 오행 아이템을 찾아보세요
                </p>
              </div>
            </div>

            {/* 쿠팡 파트너스 광고 고지 */}
            <div className="mb-6 px-3 py-2.5 bg-[#1A1A2E]/80 rounded-lg border border-[#C5A572]/10">
              <p className="text-[11px] text-[#9B9BAB] leading-relaxed">
                이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.
              </p>
            </div>

            {/* 핫딜 섹션 */}
            <section className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Flame className="size-5 text-orange-500" />
                  <h2 className="text-base font-bold text-[#F5EFE6]">지금 뜨는 핫딜</h2>
                </div>
                <button
                  onClick={() => handleViewAll('hotdeal', setViewMode)}
                  className="flex items-center gap-1 text-xs text-[#9B9BAB] hover:text-[#C5A572] transition-colors"
                >
                  전체보기
                  <ChevronRight className="size-3" />
                </button>
              </div>

              {isLoading ? (
                <div className="grid grid-cols-2 gap-3">
                  {[1, 2].map((i) => (
                    <LuckyShopProductCardSkeleton key={i} />
                  ))}
                </div>
              ) : hotDealProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {hotDealProducts.slice(0, 2).map((product) => (
                    <LuckyShopProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-6 text-center">
                  <Flame className="size-8 mx-auto mb-2 text-[#9B9BAB]" />
                  <p className="text-sm text-[#9B9BAB]">현재 핫딜 상품이 없습니다</p>
                </div>
              )}
            </section>

            {/* 트렌드 섹션 */}
            <section className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="size-5 text-[#C5A572]" />
                  <h2 className="text-base font-bold text-[#F5EFE6]">인기 트렌드</h2>
                </div>
                <button
                  onClick={() => handleViewAll('trending', setViewMode)}
                  className="flex items-center gap-1 text-xs text-[#9B9BAB] hover:text-[#C5A572] transition-colors"
                >
                  전체보기
                  <ChevronRight className="size-3" />
                </button>
              </div>

              {isLoading ? (
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex-shrink-0 w-36">
                      <LuckyShopProductCardSkeleton />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                  {trendingProducts.map((product) => (
                    <div key={product.id} className="flex-shrink-0 w-36">
                      <LuckyShopProductCard product={product} />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 구분선 */}
            <div className="my-6 flex items-center justify-center gap-2">
              <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
              <Sparkles className="size-4 text-[#C5A572]/50" />
              <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
            </div>

            {/* 오행 탭 필터 */}
            <section className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm font-medium text-[#F5EFE6]">오행으로 찾기</span>
              </div>
              <OhaengTabs
                selected={selectedOhaeng}
                onSelect={setSelectedOhaeng}
              />
            </section>

            {/* 나이대 필터 */}
            <section className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-medium text-[#F5EFE6]">나이대</span>
              </div>
              <AgeGroupFilter
                selected={selectedAgeGroup}
                onSelect={setSelectedAgeGroup}
              />
            </section>

            {/* 필터 결과 */}
            <div ref={productListRef} className="flex items-center justify-between mb-4">
              <p className="text-sm text-[#9B9BAB]">
                {viewMode === 'hotdeal' && (
                  <span className="text-orange-500 font-medium mr-1">핫딜</span>
                )}
                {viewMode === 'trending' && (
                  <span className="text-[#C5A572] font-medium mr-1">트렌드</span>
                )}
                <span className="text-[#C5A572] font-medium">{filteredProducts.length}</span>개 상품
              </p>
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="text-xs text-[#9B9BAB] hover:text-[#C5A572] transition-colors underline"
                >
                  필터 초기화
                </button>
              )}
            </div>

            {/* 상품 목록 */}
            {isLoading ? (
              <div className="grid grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <LuckyShopProductCardSkeleton key={i} />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-8 text-center">
                <Package className="size-12 mx-auto mb-4 text-[#9B9BAB]" />
                <h3 className="text-base font-medium text-[#F5EFE6] mb-2">
                  상품이 없습니다
                </h3>
                <p className="text-sm text-[#9B9BAB]">
                  다른 오행이나 나이대를 선택해보세요
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {filteredProducts.map((product) => (
                  <LuckyShopProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* 하단 장식 */}
            <div className="mt-8 flex items-center justify-center gap-2">
              <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
              <Star className="size-3 text-[#C5A572]/30" />
              <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
            </div>

            {/* 하단 여백 */}
            <div className="h-8" />
          </main>
        </div>
      </div>
    </div>
  )
}