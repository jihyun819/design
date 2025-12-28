import { cn } from '@/lib/utils'
import type { PriceDisplayProps } from '@/types/landing'

/**
 * 가격 표시 컴포넌트 - Premium Gold Design
 * 프리미엄 골드 그라디언트와 글로우 효과
 */
export function PriceDisplay({
  regularPrice,
  discountedPrice,
  discountPercentage,
  showTimer = false,
  compact = false,
  className,
}: PriceDisplayProps) {
  const formatPrice = (price: number) => {
    return price.toLocaleString('ko-KR')
  }

  if (compact) {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        <span className="text-white/60 line-through text-sm tabular-nums">
          {formatPrice(regularPrice)}원
        </span>
        <span className="text-xl font-bold text-gold-gradient tabular-nums">
          {formatPrice(discountedPrice)}원
        </span>
        <span className="discount-badge text-xs">
          {discountPercentage}%
        </span>
      </div>
    )
  }

  return (
    <div className={cn('text-center', className)}>
      {/* 할인율 배지 - 상단 */}
      <div className="mb-4">
        <span className="discount-badge text-base px-4 py-1.5">
          {discountPercentage}% 할인
        </span>
      </div>

      {/* 정가 */}
      <div className="mb-2">
        <span className="text-base sm:text-lg text-white/60 line-through tabular-nums">
          {formatPrice(regularPrice)}원
        </span>
      </div>

      {/* 할인가 - 프리미엄 골드 */}
      <div className="mb-4 relative">
        <span className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-none text-gold-gradient tabular-nums drop-shadow-[0_0_30px_rgba(197,165,114,0.3)]">
          {formatPrice(discountedPrice)}
          <span className="text-2xl sm:text-3xl ml-1">원</span>
        </span>
        {/* 골드 언더라인 */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-transparent via-[#C5A572]/50 to-transparent rounded-full" />
      </div>

      {/* 런칭 특별가 라벨 */}
      <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#C5A572]/10 border border-[#C5A572]/30 rounded-full mt-2">
        <span className="w-2 h-2 bg-[#C5A572] rounded-full animate-pulse" />
        <span className="text-sm font-medium text-[#D4B896]">
          런칭 특별가
        </span>
      </div>

      {/* 타이머 메시지 */}
      {showTimer && (
        <p className="mt-4 text-sm text-[#C5A572]/80 leading-[1.5] break-keep font-medium">
          ⏱️ 이 가격은 지금 이 페이지에서만 유효합니다
        </p>
      )}
    </div>
  )
}
