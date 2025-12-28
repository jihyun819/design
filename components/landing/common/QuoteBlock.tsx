import { cn } from '@/lib/utils'
import type { QuoteBlockProps } from '@/types/landing'

/**
 * 인용문 블록 컴포넌트
 * 공감/문제 제기 섹션에서 사용
 */
export function QuoteBlock({
  children,
  variant = 'default',
  className,
}: QuoteBlockProps) {
  const variants = {
    // 기본 인용문 (공감 유도)
    default: 'border-l-4 border-[#B76E79] bg-[#1A1A2E]/60 text-white/90',

    // 강조 인용문 (핵심 메시지)
    emphasis: 'border-l-4 border-[#D4A5A5] bg-gradient-to-r from-[#B76E79]/15 to-transparent text-white',

    // 비판적 인용문 (문제 제기)
    criticism: 'border-l-4 border-red-400/60 bg-red-900/15 text-red-200',
  }

  return (
    <blockquote
      className={cn(
        'pl-5 pr-5 py-4 rounded-r-lg text-lg leading-[1.7] break-keep',
        variants[variant],
        className
      )}
    >
      {children}
    </blockquote>
  )
}
