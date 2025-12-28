'use client'

import { useScrollAnimation } from '@/hooks/useScrollAnimation'
import { ArrowRight, TrendingDown, Sparkles } from 'lucide-react'
import { useCountUpOnView } from '@/hooks/useCountUp'

interface QuickCTAProps {
  /** 원래 가격 */
  originalPrice?: number
  /** 할인 가격 */
  discountedPrice?: number
  /** 할인율 (%) */
  discountPercent?: number
  /** 남은 시간 (분) */
  remainingMinutes?: number
  /** 버튼 텍스트 */
  buttonText?: string
  /** 클릭 핸들러 */
  onClick?: () => void
  /** 추가 CSS 클래스 */
  className?: string
}

/**
 * 빠른 CTA 컴포넌트 - Premium Gold Design
 * 가격, 할인율, 긴급성 메시지와 함께 골드 스타일 버튼
 */
export function QuickCTA({
  originalPrice = 79000,
  discountedPrice = 19000,
  discountPercent = 76,
  remainingMinutes = 15,
  buttonText = '지금 바로 확인하기',
  onClick,
  className = '',
}: QuickCTAProps) {
  const { ref, isInView } = useScrollAnimation({ threshold: 0.3 })

  const priceCountUp = useCountUpOnView({
    end: discountedPrice,
    duration: 1500,
    separator: ',',
    prefix: '₩',
    isInView,
  })

  const discountCountUp = useCountUpOnView({
    end: discountPercent,
    duration: 1200,
    suffix: '%',
    isInView,
  })

  return (
    <div
      ref={ref}
      className={`
        w-full p-6
        card-gold-premium
        scroll-fade-up ${isInView ? 'in-view' : ''}
        ${className}
      `}
    >
      {/* 긴급성 뱃지 - 골드 */}
      <div className="flex items-center justify-center gap-2 mb-5">
        <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C5A572] opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#C5A572]" />
        </span>
        <span className="text-sm text-[#D4B896] font-semibold">
          지금 {remainingMinutes}분 내 신청 시 특별 할인
        </span>
      </div>

      {/* 가격 정보 */}
      <div className="flex items-center justify-center gap-4 mb-4">
        {/* 원래 가격 (취소선) */}
        <span className="text-white/60 text-lg line-through tabular-nums">
          ₩{originalPrice.toLocaleString()}
        </span>

        {/* 화살표 */}
        <ArrowRight className="size-5 text-[#C5A572]" aria-hidden="true" />

        {/* 할인 가격 - 골드 그라디언트 */}
        <span className="text-3xl font-bold text-gold-gradient count-up tabular-nums">
          {priceCountUp.formattedValue}
        </span>
      </div>

      {/* 할인율 뱃지 - 골드 */}
      <div className="flex justify-center mb-6">
        <span className="discount-badge text-sm px-4 py-1.5">
          <TrendingDown className="size-4" aria-hidden="true" />
          <span className="count-up">{discountCountUp.formattedValue}</span> 할인
        </span>
      </div>

      {/* CTA 버튼 - 프리미엄 골드 */}
      <button
        onClick={onClick}
        className="
          w-full py-4 px-6
          bg-gradient-to-r from-[#D4B896] via-[#C5A572] to-[#A68B5B]
          hover:from-[#E5C9A7] hover:via-[#D4B896] hover:to-[#B69C6C]
          text-[#0F0F1A] font-bold text-lg
          rounded-2xl
          transform transition-all duration-300
          hover:-translate-y-0.5 active:scale-[0.98]
          shadow-[0_4px_20px_rgba(197,165,114,0.4),0_0_40px_rgba(197,165,114,0.2)]
          hover:shadow-[0_8px_30px_rgba(197,165,114,0.5),0_0_60px_rgba(197,165,114,0.3)]
          relative overflow-hidden
          flex items-center justify-center gap-2
        "
      >
        <Sparkles className="size-5" aria-hidden="true" />
        {buttonText}
        {/* 샤인 효과 */}
        <span className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none" aria-hidden="true">
          <span className="absolute inset-0 -translate-x-full animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        </span>
      </button>

      {/* 안내 문구 */}
      <p className="mt-4 text-center text-xs text-white/60">
        3분이면 확인 가능 · 결제 후 즉시 확인
      </p>
    </div>
  )
}

export default QuickCTA
