import { cn } from '@/lib/utils'
import type { SectionContainerProps } from '@/types/landing'

/**
 * 섹션 래퍼 컴포넌트
 * 모든 랜딩 페이지 섹션의 일관된 레이아웃 제공
 *
 * 반응형 패딩:
 * - 모바일: 더 작은 상하 패딩, 좌우 안전 마진
 * - 태블릿/데스크톱: 더 넓은 여유 공간
 */
export function SectionContainer({
  children,
  className,
  background = 'primary',
  padding = 'lg',
  maxWidth = 'md',
  id,
}: SectionContainerProps) {
  const backgrounds = {
    primary: 'bg-[#0F0F1A]',
    secondary: 'bg-[#1A1A2E]',
    gradient: 'bg-gradient-to-b from-[#0F0F1A] to-[#1A1A2E]',
  }

  // 모바일 우선 반응형 패딩 (py: 세로, px: 가로)
  const paddings = {
    sm: 'py-10 sm:py-12 md:py-14 px-4 sm:px-6',
    md: 'py-12 sm:py-16 md:py-20 px-4 sm:px-6',
    lg: 'py-14 sm:py-20 md:py-24 px-4 sm:px-6 md:px-8',
  }

  const maxWidths = {
    sm: 'max-w-2xl',
    md: 'max-w-4xl',
    lg: 'max-w-5xl',
    xl: 'max-w-6xl',
    '2xl': 'max-w-7xl',
  }

  return (
    <section
      id={id}
      className={cn(
        backgrounds[background],
        paddings[padding],
        'relative overflow-hidden',
        className
      )}
    >
      <div className={cn('container mx-auto', maxWidths[maxWidth])}>
        {children}
      </div>
    </section>
  )
}
