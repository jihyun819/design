'use client'

import { cn } from '@/lib/utils'
import { ReactNode } from 'react'

interface GlowCardProps {
  children: ReactNode
  className?: string
  /** 상단 금빛 라인 표시 여부 */
  withTopLine?: boolean
  /** 글로우 효과 강도 (기본: medium) */
  glowIntensity?: 'low' | 'medium' | 'high'
  /** 패딩 크기 */
  padding?: 'sm' | 'md' | 'lg'
}

/**
 * GlowCard - 럭키베리 디자인 시스템의 글로우 효과 카드
 *
 * 사용 예시:
 * <GlowCard>
 *   <h2>제목</h2>
 *   <p>내용</p>
 * </GlowCard>
 */
export function GlowCard({
  children,
  className,
  withTopLine = true,
  glowIntensity = 'medium',
  padding = 'md',
}: GlowCardProps) {
  const glowClasses = {
    low: 'from-[#C5A572]/10 via-[#D4B896]/15 to-[#C5A572]/10 blur-lg',
    medium: 'from-[#C5A572]/20 via-[#D4B896]/30 to-[#C5A572]/20 blur-xl',
    high: 'from-[#C5A572]/30 via-[#D4B896]/40 to-[#C5A572]/30 blur-2xl',
  }

  const paddingClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  }

  return (
    <div className="relative">
      {/* 글로우 효과 */}
      <div
        className={cn(
          'absolute -inset-1 bg-gradient-to-r rounded-3xl',
          glowClasses[glowIntensity]
        )}
      />

      {/* 카드 본체 */}
      <div
        className={cn(
          'relative bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30',
          paddingClasses[padding],
          className
        )}
      >
        {/* 상단 금빛 라인 */}
        {withTopLine && (
          <div className="h-[2px] absolute top-0 left-0 right-0 bg-gradient-to-r from-transparent via-[#C5A572] to-transparent rounded-t-2xl" />
        )}

        {children}
      </div>
    </div>
  )
}
