'use client'

import { memo } from 'react'
import { Sparkles, Star, Zap } from 'lucide-react'
import Image from 'next/image'
import { SectionContainer } from './common/SectionContainer'
import { CTAButton } from './common/CTAButton'
import { PriceDisplay } from './common/PriceDisplay'

import type { HeroSectionProps } from '@/types/landing'
import type { HeroContent } from '@/types/landing-sections'
import type { LandingStatsSettings } from '@/types/database'
import { usePurchase } from '@/hooks/usePurchase'

// 기본 이미지 (DB에 이미지가 없을 때 사용)
const DEFAULT_IMAGES: HeroContent['images'] = []

/**
 * 히어로 섹션 - Premium Gold Design
 * 3초 후킹: 기존 운세의 단순 공식을 비판하며 시작
 * @param content - DB에서 가져온 Hero 콘텐츠 (optional)
 */
interface HeroSectionFullProps extends HeroSectionProps {
  content?: HeroContent
  landingStats: LandingStatsSettings
}

export const HeroSection = memo(function HeroSection({ pricing, content, landingStats }: HeroSectionFullProps) {
  const { handlePurchase, loading } = usePurchase({
    discountedPrice: pricing.discounted_price,
    productId: pricing.productId,
    orderName: pricing.productName,
  })

  // DB content 우선 사용, fallback to Flow D 하드코딩 데이터
  const headline = content?.headline || '같은 "재물운 좋음"인데\n왜 어떤 사람은 돈 벌고\n어떤 사람은 돈 잃었을까요?'
  const subheadline = content?.subheadline || '운세가 틀린 게 아닙니다.\n"해석"이 틀렸던 겁니다.'
  const ctaText = content?.cta_text || '🔮 내 용신이 뭔지 확인하기'
  const images = content?.images || DEFAULT_IMAGES

  return (
    <SectionContainer background="gradient" padding="lg" maxWidth="md">
      {/* 배경 효과 - 강화된 별 효과 */}
      <div className="absolute inset-0 stars-bg opacity-50 pointer-events-none" />
      <div className="absolute inset-0 noise-overlay opacity-20 pointer-events-none" />
      {/* 골드 글로우 오버레이 */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#C5A572]/5 via-transparent to-[#C5A572]/5 pointer-events-none" />

      <div className="relative z-10 text-center space-section">
        {/* 상단 배지 - 사회적 증거 */}
        <div className="flex justify-center">
          <div className="badge-gold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>🔍 {landingStats.total_users.toLocaleString()}명이 먼저 발견한 차이점</span>
          </div>
        </div>

        {/* 메인 비주얼 이미지 (DB에서 가져온 이미지가 있을 때만 표시) */}
        {images.length > 0 && (
          <div className="px-4">
            {images.length === 1 ? (
              // 단일 이미지 - 골드 보더 강화
              <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden card-gold-premium">
                <Image
                  src={images[0].url}
                  alt={images[0].alt}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 768px) 100vw, 600px"
                />
              </div>
            ) : (
              // 다중 이미지 그리드 (최대 3개)
              <div className="grid grid-cols-3 gap-3">
                {images
                  .sort((a, b) => a.order - b.order)
                  .slice(0, 3)
                  .map((image, index) => (
                    <div
                      key={`hero-image-${index}`}
                      className="relative aspect-square rounded-xl overflow-hidden card-gold-premium"
                    >
                      <Image
                        src={image.url}
                        alt={image.alt}
                        fill
                        className="object-cover"
                        priority={index === 0}
                        sizes="(max-width: 768px) 33vw, 200px"
                      />
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* 충격적 헤드라인 - 실패 사례로 시작 */}
        <div className="space-y-6">
          <h1 className="text-display text-white break-keep px-4 whitespace-pre-line">
            {headline}
          </h1>

          {/* 서브헤드라인 */}
          <p className="text-lg sm:text-xl text-white/80 break-keep px-4 whitespace-pre-line">
            {subheadline}
          </p>

          {/* 강조 박스 - 용신 개념 도입 */}
          <div className="inline-flex items-center gap-3 bg-[#1A1A2E]/80 border border-[#C5A572]/40 rounded-2xl px-6 py-4 mx-4 shadow-[0_0_20px_rgba(197,165,114,0.1)]">
            <div className="flex items-center justify-center size-8 rounded-full bg-[#C5A572]/20">
              <Sparkles className="size-5 text-[#C5A572]" />
            </div>
            <span className="text-base sm:text-lg text-white/90 break-keep leading-[1.4]">
              💡 같은 재성운이 와도 결과가 다른 이유<br />
              <span className="text-[#C5A572] font-semibold">→ 당신의 '용신'에 따라 길흉이 달라집니다</span>
            </span>
          </div>
        </div>

        {/* 차별점 강조 - 프리미엄 골드 카드 */}
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto px-4">
            {/* 카드 1 - 명리학 체계 */}
            <div className="card-gold-premium p-5 hover:shadow-[0_0_30px_rgba(197,165,114,0.2)] transition-all duration-300 group">
              <div className="icon-gold size-10 rounded-lg mb-3 mx-auto group-hover:scale-110 transition-transform">
                <Star className="size-5" />
              </div>
              <p className="text-xs font-semibold text-[#C5A572] mb-1.5 tracking-wider uppercase">명리학 체계</p>
              <p className="text-base sm:text-lg font-bold text-white leading-snug">사주명리 × 자미두수</p>
            </div>

            {/* 카드 2 - 연구 기간 */}
            <div className="card-gold-premium p-5 hover:shadow-[0_0_30px_rgba(197,165,114,0.2)] transition-all duration-300 group">
              <div className="icon-gold size-10 rounded-lg mb-3 mx-auto group-hover:scale-110 transition-transform">
                <Zap className="size-5" />
              </div>
              <p className="text-xs font-semibold text-[#C5A572] mb-1.5 tracking-wider uppercase">연구 기간</p>
              <p className="text-base sm:text-lg font-bold text-white leading-snug">{landingStats.experience_years}년 연구</p>
            </div>

            {/* 카드 3 - 기술 차별점 (전체 너비) */}
            <div className="card-gold-premium p-5 hover:shadow-[0_0_30px_rgba(197,165,114,0.2)] transition-all duration-300 col-span-2 group">
              <div className="flex items-center justify-center gap-4">
                <div className="icon-gold size-10 rounded-lg group-hover:scale-110 transition-transform">
                  <Sparkles className="size-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-[#C5A572] mb-1 tracking-wider uppercase">기술 차별점</p>
                  <p className="text-base sm:text-lg font-bold text-white leading-snug">자체 개발 AI 분석 엔진</p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* 프리미엄 구분선 */}
        <div className="divider-gold-premium mx-8" />

        {/* 가격 & CTA */}
        <div className="space-content">
          <PriceDisplay
            regularPrice={pricing.regular_price}
            discountedPrice={pricing.discounted_price}
            discountPercentage={pricing.discount_percentage}
            showTimer={true}
          />

          {/* 긴급성 메시지 */}
          <div className="px-4">
            <p className="text-sm sm:text-base text-[#C5A572]/90 break-keep leading-[1.5] font-medium">
              ⏱️ 런칭 특별가 · <span className="text-white/90 font-bold">{landingStats.remaining_slots}자리 남음</span>
            </p>
          </div>

          {/* CTA 버튼 - 프리미엄 골드 + 펄스 */}
          <div className="px-4">
            <CTAButton
              onClick={handlePurchase}
              loading={loading}
              variant="primary"
              size="lg"
              fullWidth
              pulse
              showIcon
              className="max-w-sm mx-auto"
            >
              {ctaText}
            </CTAButton>
          </div>

          {/* 신뢰 마이크로카피 */}
          <p className="text-xs text-white/60 px-4">
            💳 토스페이먼츠 안전결제 · 📱 결제 후 5분 내 리포트 제공
          </p>
        </div>
      </div>
    </SectionContainer>
  )
})

HeroSection.displayName = 'HeroSection'
