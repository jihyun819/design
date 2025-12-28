'use client'

import { SectionContainer } from './common/SectionContainer'
import { Zap, CheckCircle } from 'lucide-react'
import { CTAButton } from './common/CTAButton'
import { PriceDisplay } from './common/PriceDisplay'

import type { PricingSectionProps } from '@/types/landing'
import type { LandingStatsSettings } from '@/types/database'
import { usePurchase } from '@/hooks/usePurchase'

interface PricingSectionFullProps extends PricingSectionProps {
  landingStats: LandingStatsSettings
}

/**
 * 가격 & 최종 CTA 섹션
 * 최종 전환 유도
 */
export function PricingSection({ pricing, landingStats }: PricingSectionFullProps) {
  const { handlePurchase, loading } = usePurchase({
    discountedPrice: pricing.discounted_price,
    productId: pricing.productId,
    orderName: pricing.productName,
  })

  return (
    <SectionContainer background="gradient" padding="lg" maxWidth="md">
      {/* 배경 효과 */}
      <div className="absolute inset-0 stars-bg opacity-30" />

      <div className="relative z-10 text-center space-section">
        {/* 타이틀 - 질문 형태로 */}
        <div className="space-y-2">
          <h2 className="text-headline text-white break-keep">
            2026년, 준비되셨나요?
          </h2>
          <p className="text-body-lg text-white/70">
            올해는 다르게 시작해 보세요.
          </p>
        </div>

        {/* 가격 카드 - 로즈골드 */}
        <div className="max-w-xl mx-auto p-8 bg-gradient-to-br from-[#1A1A2E] to-[#0F0F1A] border-2 border-[#B76E79] rounded-3xl shadow-2xl shadow-[#B76E79]/20">
          {/* 가격 표시 */}
          <PriceDisplay
            regularPrice={pricing.regular_price}
            discountedPrice={pricing.discounted_price}
            discountPercentage={pricing.discount_percentage}
            showTimer={false}
            compact={false}
          />

          {/* 런칭 특별가 강조 */}
          <div className="mt-8 mb-8">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-900/25 border border-red-400/40 rounded-full">
              <Zap className="size-5 text-red-400" />
              <span className="text-sm font-bold text-red-300">
                런칭 특별가
              </span>
            </div>
          </div>

          {/* 긴급성 메시지 - 선착순 잔여 수량 */}
          <div className="mb-8 space-tight">
            <p className="text-body font-bold text-white break-keep">
              ⏱️ 런칭 특별가는 <span className="text-red-400">선착순 {landingStats.total_slots.toLocaleString()}명</span>까지입니다
            </p>
            <p className="text-body-sm text-[#C5A572] break-keep font-semibold">
              현재 {landingStats.purchased_count.toLocaleString()}명이 구매했습니다. <span className="text-red-400">{landingStats.remaining_slots}자리</span> 남았습니다.
            </p>
          </div>

          {/* CTA 버튼 */}
          <CTAButton
            onClick={handlePurchase}
            loading={loading}
            variant="primary"
            size="lg"
            fullWidth
            pulse
            className="mb-8"
          >
            🔮 내 2026년 기회의 달 확인하기
          </CTAButton>

          {/* 포함 내역 */}
          <div className="pt-6 border-t border-[#B76E79]/20 space-tight text-caption text-white/60 break-keep">
            <div className="flex items-center justify-center gap-2">
              <CheckCircle className="size-4 text-[#C5A572]" />
              <span>2026년 유년명궁 분석 (테마 도출)</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <CheckCircle className="size-4 text-[#C5A572]" />
              <span>12개월 상세 흐름 + 실전 조언</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <CheckCircle className="size-4 text-[#C5A572]" />
              <span>사주명리 + 자미두수 이중 검증</span>
            </div>
          </div>

          {/* 리스크 리버설 */}
          <div className="mt-6 p-4 bg-[#1A1A2E]/50 rounded-xl border border-[#C5A572]/20">
            <p className="text-caption text-white/70 break-keep">
              😟 "결제하고 후회하면 어쩌지?"<br />
              <span className="text-[#C5A572]">→ 열람 전 취소는 100% 환불됩니다.</span>
            </p>
          </div>
        </div>
      </div>
    </SectionContainer>
  )
}
