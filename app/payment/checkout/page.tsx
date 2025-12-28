'use client'

/**
 * 결제 체크아웃 페이지
 *
 * Clean Architecture 기반 usePaymentWidget 훅을 사용하여 결제 위젯을 관리합니다.
 * - 위젯 초기화: InitializeWidgetUseCase
 * - 결제 요청: RequestPaymentUseCase
 */

import { useEffect, useState, Suspense } from 'react'
import { AlertCircle, ArrowLeft, CreditCard, Shield, Sparkles, Star } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { usePaymentWidget } from '@/hooks/usePaymentWidget'
import { DiscountBadge } from '@/components/referral'
import type { AvailableDiscountResponse } from '@/types/referral'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui-base/dialog'

// ============================================================================
// CheckoutContent Component
// ============================================================================

function CheckoutContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const productId = searchParams.get('productId')
  const amount = searchParams.get('amount')
  const orderName = searchParams.get('orderName')

  // 할인 정보 상태
  const [discount, setDiscount] = useState<AvailableDiscountResponse | null>(null)

  // 할인 정보 조회
  useEffect(() => {
    const fetchDiscount = async () => {
      try {
        const res = await fetch('/api/referral/discount')
        if (res.ok) {
          const data: AvailableDiscountResponse = await res.json()
          if (data.hasDiscount && data.token) {
            setDiscount(data)
          }
        }
      } catch (error) {
        console.error('Failed to fetch discount:', error)
      }
    }
    fetchDiscount()
  }, [])

  // 할인 적용 시 실제 결제 금액 계산
  const originalAmount = parseInt(amount || '0', 10)
  // NaN 검증: 훅에서도 검증하지만, 할인 계산 전에 방어적 검증 추가
  const safeOriginalAmount = isNaN(originalAmount) || originalAmount < 0 ? 0 : originalAmount
  const discountAmount = discount?.token?.discountAmount ?? 0
  const finalAmount = Math.max(0, safeOriginalAmount - discountAmount)

  // Clean Architecture 기반 결제 위젯 훅
  const {
    isReady,
    error,
    loading,
    processing,
    requestPayment,
    alert,
  } = usePaymentWidget({
    productId,
    amount: finalAmount.toString(), // 할인 적용된 금액 전달
    orderName,
  })

  // 이탈 방지: beforeunload 이벤트
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isReady && !processing) {
        e.preventDefault()
        e.returnValue = ''
        return ''
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isReady, processing])

  // 결제 버튼 클릭 핸들러
  const handlePayment = async () => {
    await requestPayment()
  }

  // 에러 화면
  if (error) {
    return (
      <div className="min-h-screen bg-[#0F0F1A] relative">
        <div className="absolute inset-0 stars-bg opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/40 to-[#0F0F1A]" />

        <div className="relative z-10 w-full max-w-md mx-auto px-4 py-10">
          <div className="card-mystic p-8 text-center">
            <div className="size-16 mx-auto mb-6 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center">
              <AlertCircle className="size-8 text-red-400" />
            </div>
            <h2 className="text-xl font-bold text-[#F5EFE6] mb-2 font-serif-heading">
              결제 오류
            </h2>
            <p className="text-[#9B9BAB] mb-6 break-keep">{error}</p>
            <button onClick={() => router.push('/')} className="w-full btn-navy py-3 rounded-xl font-medium">
              홈으로 돌아가기
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0F0F1A] relative">
      {/* 배경 효과 */}
      <div className="absolute inset-0 stars-bg opacity-25" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/40 to-[#0F0F1A]" />

      <div className="relative z-10 w-full max-w-md mx-auto px-4 py-10">
        {/* 뒤로가기 버튼 */}
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-[#9B9BAB] hover:text-[#F5EFE6] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F1A] rounded-lg px-4 py-2.5 min-h-[44px]"
        >
          <ArrowLeft className="size-4" />
          <span className="text-sm">뒤로가기</span>
        </button>

        {/* 헤더 */}
        <div className="mt-6 mb-8 text-center">
          <div className="inline-flex items-center gap-2 bg-[#1A1A2E] border border-[#C5A572]/30 text-[#D4B896] px-4 py-2 rounded-full text-sm">
            <CreditCard className="size-4" />
            <span>안전한 결제</span>
          </div>
          <h1 className="mt-4 text-2xl md:text-3xl font-bold text-[#F5EFE6] font-serif-heading">
            결제하기
          </h1>
        </div>

        {/* 할인 배지 (할인이 있을 때만 표시) */}
        {discount?.hasDiscount && discount.token && (
          <DiscountBadge
            discountAmount={discount.token.discountAmount}
            expiresAt={discount.token.expiresAt}
            className="mb-4"
          />
        )}

        {/* 결제 정보 요약 */}
        <div className="card-mystic p-6 mb-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-[#9B9BAB]">상품명</p>
              <p className="mt-1 text-base font-medium text-[#F5EFE6] break-keep">
                {orderName}
              </p>
            </div>
          </div>
          <div className="divider-gold my-4" />

          {/* 할인 적용 시 원가 표시 */}
          {discountAmount > 0 && (
            <>
              <div className="flex items-end justify-between gap-4 mb-2">
                <p className="text-sm text-[#9B9BAB]">정가</p>
                <p className="text-lg text-[#9B9BAB] line-through tabular-nums">
                  {safeOriginalAmount.toLocaleString()}원
                </p>
              </div>
              <div className="flex items-end justify-between gap-4 mb-3">
                <p className="text-sm text-green-400">친구 초대 할인</p>
                <p className="text-lg text-green-400 tabular-nums">
                  -{discountAmount.toLocaleString()}원
                </p>
              </div>
            </>
          )}

          <div className="flex items-end justify-between gap-4">
            <p className="text-sm text-[#9B9BAB]">결제 금액</p>
            <p className="text-2xl font-bold text-gold-gradient tabular-nums">
              {finalAmount.toLocaleString()}원
            </p>
          </div>
          <div className="mt-4 flex items-center gap-2 text-[#9B9BAB]">
            <Shield className="size-4 text-[#C5A572]" />
            <span className="text-xs">토스페이먼츠 안전 결제</span>
          </div>
        </div>

        {/* 결제 위젯 영역 */}
        <div className="card-mystic overflow-hidden">
          <div className="p-6">
            {/* 위젯 렌더링 영역 */}
            <div
              id="payment-widget"
              className="min-h-[240px] rounded-xl overflow-hidden bg-white border border-[#C5A572]/20"
            >
              {!isReady && (
                <div className="flex flex-col items-center justify-center h-[240px] bg-[#0F0F1A]/60">
                  <div className="relative">
                    <Sparkles className="size-10 text-[#C5A572] animate-pulse" />
                    <div className="absolute inset-0 blur-lg bg-[#C5A572]/30 animate-pulse" />
                  </div>
                  <p className="text-[#9B9BAB] mt-4">결제 수단 로딩 중...</p>
                </div>
              )}
            </div>

            <div className="mt-6">
              {/* 결제 버튼 */}
              <button
                onClick={handlePayment}
                disabled={processing || !isReady}
                className="w-full btn-gold py-4 text-lg font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processing ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin size-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    처리 중...
                  </span>
                ) : !isReady ? (
                  '준비 중...'
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    결제하기
                    <Sparkles className="size-5" />
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 하단 장식 */}
        <div className="mt-8 flex items-center justify-center gap-2">
          <div className="w-10 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/50" />
          <Star className="size-3 text-[#C5A572]/50" />
          <div className="w-10 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/50" />
        </div>
      </div>

      {/* 결제 수단 미선택/에러 알림 Dialog */}
      <Dialog open={alert.show} onOpenChange={(open) => !open && alert.dismiss()}>
        <DialogContent variant="dark">
          <DialogHeader>
            <DialogTitle className="text-[#F5EFE6]">알림</DialogTitle>
            <DialogDescription className="text-[#9B9BAB]">
              {alert.message || '결제를 진행하려면 카드, 계좌이체 등 원하시는 결제 수단을 먼저 선택해주세요.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button onClick={alert.dismiss} className="btn-gold px-6 py-2 rounded-lg">
              확인
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============================================================================
// Page Export
// ============================================================================

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0F0F1A] relative">
          <div className="absolute inset-0 stars-bg opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/40 to-[#0F0F1A]" />
          <div className="relative z-10 w-full max-w-md mx-auto px-4 py-10">
            <div className="card-mystic p-8 text-center">
              <Sparkles className="size-10 text-[#C5A572] animate-pulse mx-auto mb-4" />
              <h2 className="text-xl font-bold text-[#F5EFE6]">로딩 중...</h2>
            </div>
          </div>
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  )
}
