'use client'

/**
 * 기프티콘 교환 페이지 (리팩토링)
 *
 * /giftshop
 *
 * Features:
 * - 상품 검색 및 필터링
 * - 카테고리/가격대/정렬 필터
 * - 상품 상세 모달
 * - 교환 다이얼로그
 * - 럭키베리 다크 테마 디자인
 */

import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { LoginModal } from '@/components/auth/LoginModal'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { Badge } from '@/components/ui-base/badge'
import { Skeleton } from '@/components/ui-base/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui-base/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui-base/dialog'
import { Gift, Coins, Phone, AlertCircle, History, Star, Search, ArrowRight, LogIn, Lock } from 'lucide-react'
import { ProductDetailModal, InterstitialAdPopup, GiftProductCard } from '@/components/giftshop'
import { CATEGORY_LABELS } from '@/types/giftshop'
import type { GiftCategory } from '@/types/giftshop'
import { CATEGORY_TABS } from '@/constants/giftshop'
import {
  useGiftshopAuth,
  useGiftshopBalance,
  useGiftshopFilters,
  useGiftshopProducts,
  useGiftshopExchange,
  useGiftshopModals,
} from '@/hooks/giftshop'

export default function GiftShopPage() {
  // 인증 상태
  const auth = useGiftshopAuth()

  // 필터 상태
  const { filters, setFilters } = useGiftshopFilters()

  // 포인트 잔액
  const { balance, setBalance } = useGiftshopBalance({
    isAuthLoading: auth.isAuthLoading,
    isLoggedIn: auth.isLoggedIn,
  })

  // 상품 목록
  const {
    sortedProducts,
    loading,
    loadingMore,
    hasMore,
    totalCount,
    loadingProgress,
    loadMoreRef,
    products,
  } = useGiftshopProducts({
    isAuthLoading: auth.isAuthLoading,
    isLoggedIn: auth.isLoggedIn,
    filters,
  })

  // 교환 로직
  const exchange = useGiftshopExchange({ balance, setBalance })

  // 모달 상태
  const modals = useGiftshopModals({
    isAuthLoading: auth.isAuthLoading,
    isLoggedIn: auth.isLoggedIn,
    setExchangeProduct: exchange.setExchangeProduct,
    setPhoneNumber: exchange.setPhoneNumber,
  })

  // 비로그인 시 로그인 유도 화면
  if (!auth.isAuthLoading && !auth.isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0D0D1A]">
        <div className="flex justify-center">
          <div className="w-full max-w-md bg-[#0F0F1A] relative min-h-screen">
            <PageHeader />
            <div className="absolute inset-0 stars-bg opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />

            <main className="px-4 py-6 relative z-10 flex flex-col items-center justify-center min-h-[80vh]">
              <div className="w-full bg-gradient-to-br from-[#1A1A2E] to-[#252540] rounded-2xl border border-[#C5A572]/30 p-8 text-center">
                <div className="mx-auto size-20 rounded-full bg-gradient-to-br from-[#C5A572]/20 to-[#D4B896]/20 flex items-center justify-center mb-6">
                  <Lock className="size-10 text-[#C5A572]" />
                </div>

                <h1 className="text-2xl font-bold text-[#F5EFE6] font-serif-heading mb-3">
                  로그인이 필요해요
                </h1>

                <p className="text-[#9B9BAB] text-sm mb-6 leading-relaxed">
                  포인트 상점은 회원 전용 서비스입니다.<br />
                  로그인하시면 포인트로 다양한 기프티콘을<br />
                  교환하실 수 있어요.
                </p>

                <div className="bg-[#0D0D1A]/50 rounded-xl p-4 mb-6">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <Gift className="size-4 text-[#C5A572]" />
                    <span className="text-sm font-medium text-[#F5EFE6]">포인트 상점 혜택</span>
                  </div>
                  <ul className="text-xs text-[#9B9BAB] space-y-2 text-left">
                    <li className="flex items-start gap-2">
                      <Star className="size-3 text-[#C5A572] mt-0.5 flex-shrink-0" />
                      <span>리뷰 작성으로 포인트 적립</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Star className="size-3 text-[#C5A572] mt-0.5 flex-shrink-0" />
                      <span>스타벅스, 편의점, 치킨 등 다양한 기프티콘</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Star className="size-3 text-[#C5A572] mt-0.5 flex-shrink-0" />
                      <span>즉시 SMS로 쿠폰 발송</span>
                    </li>
                  </ul>
                </div>

                <Button
                  onClick={() => auth.setLoginModalOpen(true)}
                  className="w-full h-12 bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#0D0D1A] font-medium hover:opacity-90 transition-opacity"
                >
                  <LogIn className="size-5 mr-2" />
                  로그인하고 기프티콘 받기
                </Button>

                <Link href="/" className="block mt-4">
                  <Button
                    variant="ghost"
                    className="text-[#9B9BAB] hover:text-[#F5EFE6] hover:bg-[#1A1A2E]/50"
                  >
                    홈으로 돌아가기
                  </Button>
                </Link>
              </div>

              <div className="mt-8 flex items-center justify-center gap-2">
                <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
                <Star className="size-3 text-[#C5A572]/30" />
                <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
              </div>
            </main>
          </div>
        </div>

        <LoginModal open={auth.loginModalOpen} onOpenChange={auth.setLoginModalOpen} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0D0D1A]">
      <div className="flex justify-center">
        <div className="w-full max-w-md bg-[#0F0F1A] relative min-h-screen">
          <PageHeader />
          <div className="absolute inset-0 stars-bg opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />

          <main className="px-4 py-6 relative z-10">
            {/* 페이지 타이틀 */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-gradient-to-br from-[#C5A572] to-[#D4B896] flex items-center justify-center">
                  <Gift className="size-5 text-[#1A1A2E]" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-[#F5EFE6] font-serif-heading">
                    기프티콘 교환
                  </h1>
                  <p className="text-xs text-[#9B9BAB]">
                    포인트로 기프티콘을 교환하세요
                  </p>
                </div>
              </div>
              <Link href="/giftshop/history">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[#9B9BAB] hover:text-[#F5EFE6] hover:bg-[#1A1A2E]"
                >
                  <History className="size-4 mr-1" />
                  내역
                </Button>
              </Link>
            </div>

            {/* 포인트 잔액 카드 */}
            <div className="mb-6 bg-gradient-to-br from-[#1A1A2E] to-[#252540] rounded-xl border border-[#C5A572]/30 p-4">
              {loading ? (
                <Skeleton className="h-12 w-40 bg-[#C5A572]/10" />
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#9B9BAB] mb-1">보유 포인트</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-[#F5EFE6]">
                        {balance.toLocaleString()}
                      </span>
                      <span className="text-lg text-[#C5A572]">P</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Link
                      href="/mypage/points"
                      className="flex items-center gap-1 text-xs text-[#C5A572] hover:text-[#D4B896] transition-colors"
                    >
                      <Coins className="size-3" />
                      포인트 내역
                      <ArrowRight className="size-3" />
                    </Link>
                    <Link
                      href="/points/guide"
                      className="flex items-center gap-1 text-xs text-[#9B9BAB] hover:text-[#F5EFE6] transition-colors"
                    >
                      적립 안내
                      <ArrowRight className="size-3" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* 안내 메시지 */}
            <div className="mb-6 p-3 bg-[#C5A572]/10 border border-[#C5A572]/20 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="size-4 text-[#C5A572] flex-shrink-0 mt-0.5" />
                <div className="text-xs text-[#D4B896]">
                  <p className="font-medium mb-1">교환 안내</p>
                  <ul className="space-y-0.5 text-[#9B9BAB]">
                    <li>- 입력한 전화번호로 문자 발송됩니다</li>
                    <li>- 교환 후 취소/환불 불가</li>
                    <li>- 일일 교환 최대 5회</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* 검색 입력 */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#9B9BAB]" />
              <Input
                type="text"
                placeholder="상품명으로 검색"
                value={filters.searchQuery}
                onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                className="pl-10 bg-[#1A1A2E] border-[#C5A572]/20 text-[#F5EFE6] placeholder:text-[#9B9BAB] focus:border-[#C5A572]/50"
              />
            </div>

            {/* 카테고리 탭 */}
            <Tabs
              value={filters.category}
              onValueChange={(value) => value && setFilters({ ...filters, category: value as GiftCategory })}
              className="mb-6"
            >
              <TabsList className="w-full overflow-x-auto bg-[#1A1A2E] border border-[#C5A572]/20 p-1 rounded-lg flex gap-1 no-scrollbar">
                {CATEGORY_TABS.map((cat) => (
                  <TabsTrigger
                    key={cat}
                    value={cat}
                    className="flex-shrink-0 px-3 py-2 text-xs rounded-md text-[#9B9BAB] hover:text-[#F5EFE6] data-[active]:bg-[#C5A572] data-[active]:text-[#0D0D1A] data-[active]:font-semibold transition-colors"
                  >
                    {CATEGORY_LABELS[cat]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            {/* 상품 개수 */}
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-[#9B9BAB]">
                {loading ? (
                  <Skeleton className="h-4 w-20 bg-[#C5A572]/10 inline-block" />
                ) : (
                  <>
                    <span className="text-[#C5A572] font-medium">{totalCount}</span>개 상품
                    {products.length < totalCount && (
                      <span className="text-xs ml-2">({products.length}개 로드됨)</span>
                    )}
                  </>
                )}
              </p>
            </div>

            {/* 상품 목록 */}
            {loading ? (
              <div className="grid grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-52 w-full bg-[#1A1A2E] rounded-xl" />
                ))}
              </div>
            ) : sortedProducts.length === 0 ? (
              <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-8 text-center">
                <Gift className="size-12 mx-auto mb-4 text-[#9B9BAB]" />
                <h3 className="text-base font-medium text-[#F5EFE6] mb-2">상품이 없습니다</h3>
                <p className="text-sm text-[#9B9BAB]">다른 카테고리를 선택해보세요</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  {sortedProducts.map((product) => (
                    <GiftProductCard
                      key={product.goodsNo}
                      product={product}
                      userBalance={balance}
                      onViewDetail={() => modals.handleViewDetail(product)}
                      onExchange={() => exchange.handleOpenExchange(product)}
                    />
                  ))}
                </div>

                {/* 무한 스크롤 트리거 & 로딩 인디케이터 */}
                <div ref={loadMoreRef} className="mt-6 flex justify-center">
                  {loadingMore && (
                    <div className="flex items-center gap-2 text-[#9B9BAB]">
                      <div className="size-4 border-2 border-[#C5A572]/30 border-t-[#C5A572] rounded-full animate-spin" />
                      <span className="text-sm">상품 표시 중...</span>
                    </div>
                  )}
                  {!hasMore && products.length > 0 && (
                    <p className="text-xs text-[#9B9BAB]">모든 상품을 불러왔습니다</p>
                  )}
                </div>
              </>
            )}

            {/* 하단 장식 */}
            <div className="mt-8 flex items-center justify-center gap-2">
              <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
              <Star className="size-3 text-[#C5A572]/30" />
              <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
            </div>
          </main>
        </div>
      </div>

      {/* 인터스티셜 광고 팝업 */}
      <InterstitialAdPopup
        isOpen={modals.showAdPopup}
        onClose={modals.handleCloseAdPopup}
        isLoading={loading}
        loadingProgress={loadingProgress}
      />

      {/* 상품 상세 모달 */}
      <ProductDetailModal
        product={modals.detailProduct}
        open={modals.detailOpen}
        onOpenChange={(open) => !open && modals.handleCloseDetail()}
        userBalance={balance}
        onExchange={modals.handleExchangeFromDetail}
        isExchanging={false}
      />

      {/* 교환 다이얼로그 */}
      <Dialog open={!!exchange.exchangeProduct} onOpenChange={() => exchange.setExchangeProduct(null)}>
        <DialogContent variant="dark" className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="text-[#F5EFE6]">기프티콘 교환</DialogTitle>
            <DialogDescription className="text-[#9B9BAB]">
              교환하실 상품 정보를 확인하고 전화번호를 입력해주세요
            </DialogDescription>
          </DialogHeader>
          {exchange.exchangeProduct && (
            <div className="space-y-4">
              <div className="p-4 bg-[#0D0D1A] rounded-lg border border-[#C5A572]/20">
                <p className="text-xs text-[#9B9BAB] mb-1">{exchange.exchangeProduct.goodsComName}</p>
                <p className="font-medium text-[#F5EFE6]">{exchange.exchangeProduct.goodsName}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-sm text-[#9B9BAB]">필요 포인트</span>
                  <Badge variant="default" className="text-base bg-[#C5A572] text-[#0D0D1A]">
                    {exchange.exchangeProduct.pointCost.toLocaleString()}P
                  </Badge>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm text-[#9B9BAB]">교환 후 잔액</span>
                  <span className="text-sm font-medium text-[#C5A572]">
                    {(balance - exchange.exchangeProduct.pointCost).toLocaleString()}P
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-[#F5EFE6]">전화번호</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#9B9BAB]" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="01012345678"
                    value={exchange.phoneNumber}
                    onChange={(e) => exchange.setPhoneNumber(e.target.value)}
                    maxLength={11}
                    className="pl-10 bg-[#0D0D1A] border-[#C5A572]/20 text-[#F5EFE6] placeholder:text-[#9B9BAB]"
                    disabled={exchange.exchanging}
                  />
                </div>
                <p className="text-xs text-[#9B9BAB]">하이픈(-) 없이 숫자만 입력해주세요</p>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => exchange.setExchangeProduct(null)}
              disabled={exchange.exchanging}
              className="border-[#C5A572]/30 text-[#9B9BAB] hover:text-[#F5EFE6] hover:bg-[#252540]"
            >
              취소
            </Button>
            <Button
              onClick={exchange.handleExchange}
              disabled={exchange.exchanging || !exchange.phoneNumber}
              className="bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#0D0D1A] hover:opacity-90"
            >
              {exchange.exchanging ? '교환 중...' : '교환하기'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
