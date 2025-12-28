import { memo } from 'react'
import { cn } from '@/lib/utils'
import type { SectionHeaderProps } from '@/types/landing'

/**
 * 섹션 헤더 컴포넌트 - Premium Gold Design
 * 프리미엄 골드 강조와 명확한 타이포그래피 계층
 */
export const SectionHeader = memo(function SectionHeader({
  title,
  subtitle,
  highlight,
  align = 'center',
  size = 'default',
  showDivider = false,
  className,
}: SectionHeaderProps & { size?: 'small' | 'default' | 'large'; showDivider?: boolean }) {
  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
  }

  const titleSizes = {
    small: 'text-xl sm:text-2xl md:text-3xl',
    default: 'text-2xl sm:text-3xl md:text-4xl',
    large: 'text-3xl sm:text-4xl md:text-5xl',
  }

  return (
    <div className={cn(alignClasses[align], 'mb-10 sm:mb-12', className)}>
      {/* 서브타이틀 - 골드 배지 스타일 */}
      {subtitle && (
        <div className={cn('mb-4', align === 'center' ? 'flex justify-center' : '')}>
          <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#C5A572] tracking-wider uppercase break-keep leading-[1.5]">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-[#C5A572]/60" />
            {subtitle}
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-[#C5A572]/60" />
          </span>
        </div>
      )}

      {/* 메인 타이틀 */}
      <h2 className={cn(
        titleSizes[size],
        'font-bold text-white leading-[1.25] break-keep tracking-tight'
      )}>
        {title}
      </h2>

      {/* 하이라이트 텍스트 - 골드 그라디언트 */}
      {highlight && (
        <p className="mt-4 sm:mt-5 text-lg sm:text-xl md:text-2xl text-gold-gradient font-semibold break-keep leading-[1.35]">
          {highlight}
        </p>
      )}

      {/* 선택적 구분선 */}
      {showDivider && (
        <div className="mt-6 sm:mt-8 divider-gold mx-auto max-w-[120px]" />
      )}
    </div>
  )
})

SectionHeader.displayName = 'SectionHeader'
