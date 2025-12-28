'use client'

import { useScrollAnimation } from '@/hooks/useScrollAnimation'
import { useCountUpOnView } from '@/hooks/useCountUp'
import { ReactNode } from 'react'

interface StatBlockProps {
  /** 숫자 값 */
  value: number
  /** 레이블 */
  label: string
  /** 접미사 (예: "명", "%", "년+") */
  suffix?: string
  /** 접두사 (예: "₩") */
  prefix?: string
  /** 소수점 자릿수 */
  decimals?: number
  /** 아이콘 (React 노드) */
  icon?: ReactNode
  /** 애니메이션 지속 시간 (ms) */
  duration?: number
  /** 추가 CSS 클래스 */
  className?: string
}

/**
 * 통계 블록 컴포넌트 - Premium Gold Design
 * 숫자와 레이블을 프리미엄 골드 스타일로 표시
 */
export function StatBlock({
  value,
  label,
  suffix = '',
  prefix = '',
  decimals = 0,
  icon,
  duration = 2000,
  className = '',
}: StatBlockProps) {
  const { ref, isInView } = useScrollAnimation({ threshold: 0.3 })

  const countUp = useCountUpOnView({
    end: value,
    duration,
    separator: ',',
    suffix,
    prefix,
    decimals,
    isInView,
  })

  return (
    <div
      ref={ref}
      className={`
        flex flex-col items-center justify-center
        p-5 sm:p-6
        card-gold-premium
        scroll-fade-up ${isInView ? 'in-view' : ''}
        group hover:shadow-[0_0_25px_rgba(197,165,114,0.15)]
        transition-all duration-300
        ${className}
      `}
    >
      {/* 아이콘 */}
      {icon && (
        <div className="mb-3 icon-gold w-10 h-10 rounded-lg group-hover:scale-110 transition-transform">
          {icon}
        </div>
      )}

      {/* 숫자 - 골드 그라디언트 */}
      <div className="stat-gold text-3xl sm:text-4xl font-bold count-up tabular-nums">
        {countUp.formattedValue}
      </div>

      {/* 레이블 */}
      <div className="mt-2 text-sm sm:text-base text-white/70 font-medium">
        {label}
      </div>
    </div>
  )
}

interface StatGridProps {
  /** 통계 항목들 */
  stats: Omit<StatBlockProps, 'className'>[]
  /** 열 개수 (2, 3, 4) */
  columns?: 2 | 3 | 4
  /** 추가 CSS 클래스 */
  className?: string
}

/**
 * 통계 그리드 컴포넌트
 *
 * 여러 StatBlock을 그리드로 배치
 */
export function StatGrid({ stats, columns = 2, className = '' }: StatGridProps) {
  const { ref, isInView } = useScrollAnimation({ threshold: 0.2 })

  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-4',
  }

  return (
    <div
      ref={ref}
      className={`
        grid ${gridCols[columns]} gap-3
        scroll-fade-up ${isInView ? 'in-view' : ''}
        ${className}
      `}
    >
      {stats.map((stat, index) => (
        <StatBlock
          key={index}
          {...stat}
          className="scroll-fade-up"
          // stagger 효과를 위한 delay
        />
      ))}
    </div>
  )
}

export default StatBlock
