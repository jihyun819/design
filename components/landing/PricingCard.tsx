'use client'

import { usePurchase } from '@/hooks/usePurchase'
import { Sparkles, Check, Shield } from 'lucide-react'

interface PricingCardProps {
  productId: string
  productName: string
  regularPrice: number
  discountedPrice: number
  discountPercentage: number
}

export function PricingCard({
  productId,
  productName,
  regularPrice,
  discountedPrice,
  discountPercentage
}: PricingCardProps) {
  const { handlePurchase, loading } = usePurchase({
    discountedPrice,
    productId,
    orderName: productName,
  })

  return (
    <section className="relative bg-[#0F0F1A] py-16 px-4 overflow-hidden">
      {/* 배경 효과 */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#1A1A2E] to-[#0F0F1A]" />
      <div className="absolute inset-0 stars-bg opacity-40" />

      <div className="container mx-auto max-w-lg relative z-10">
        {/* 섹션 타이틀 */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-[#F5EFE6] mb-2 font-serif-heading">
            특별 할인가
          </h2>
          <p className="text-sm text-[#9B9BAB]">지금 결제하면 최대 혜택</p>
        </div>

        {/* 프라이싱 카드 */}
        <div className="relative">
          {/* 금빛 글로우 */}
          <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A572]/30 via-[#D4B896]/40 to-[#C5A572]/30 blur-xl rounded-3xl" />

          <div className="relative bg-[#1A1A2E] rounded-2xl overflow-hidden border border-[#C5A572]/40">
            {/* 상단 배지 */}
            <div className="bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#1A1A2E] text-center py-3 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
              <span className="text-sm font-bold relative z-10">
                지금 주문하면 {discountPercentage}% 할인!
              </span>
            </div>

            <div className="p-8">
              {/* 가격 */}
              <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-3 mb-3">
                  <span className="text-xl text-[#9B9BAB] line-through">
                    {regularPrice.toLocaleString()}원
                  </span>
                  <span className="bg-[#C5A572]/20 text-[#D4B896] px-3 py-1 rounded-full text-sm font-bold border border-[#C5A572]/30">
                    -{discountPercentage}%
                  </span>
                </div>
                <div className="flex items-end justify-center gap-1">
                  <span className="text-5xl font-bold text-gold-gradient tracking-tight">
                    {discountedPrice.toLocaleString()}
                  </span>
                  <span className="text-2xl text-[#9B9BAB] mb-1">원</span>
                </div>
              </div>

              {/* 구분선 */}
              <div className="divider-gold mb-8" />

              {/* 포함 내역 */}
              <div className="space-y-4 mb-8">
                <p className="text-sm font-semibold text-[#D4B896] mb-4">
                  포함 내역
                </p>
                {[
                  '상세한 사주팔자 분석',
                  '2026년 신년 운세',
                  '재열람 30일 제공',
                  'SMS/카카오톡 알림'
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3 group">
                    <div className="flex-shrink-0 size-5 bg-[#C5A572]/20 border border-[#C5A572]/30 rounded-full flex items-center justify-center group-hover:bg-[#C5A572]/30 transition-colors">
                      <Check className="size-3 text-[#D4B896]" />
                    </div>
                    <span className="text-sm text-[#E8DFD0]">{item}</span>
                  </div>
                ))}
              </div>

              {/* CTA 버튼 */}
              <button
                onClick={handlePurchase}
                disabled={loading}
                className="w-full btn-gold py-4 text-lg font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed animate-glow-pulse"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin size-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    처리 중...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <span>2026 신년 운세 확인하기</span>
                    <Sparkles className="size-5" />
                  </span>
                )}
              </button>

              <p className="text-xs text-[#9B9BAB] text-center mt-4">
                결제 후 정보 입력 페이지로 이동합니다
              </p>
            </div>
          </div>
        </div>

        {/* 안심 결제 안내 */}
        <div className="mt-8 flex items-center justify-center gap-2 text-[#9B9BAB]">
          <Shield className="size-4 text-[#C5A572]" />
          <span className="text-sm">안전한 토스페이먼츠 결제</span>
        </div>

        {/* 하단 장식 */}
        <div className="mt-8 flex items-center justify-center">
          <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-[#C5A572]/50 to-transparent" />
        </div>
      </div>

      {/* shimmer 애니메이션 */}
      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </section>
  )
}
