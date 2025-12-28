'use client'

import { useScrollAnimation } from '@/hooks/useScrollAnimation'
import { X, Sparkles, Check } from 'lucide-react'

interface ComparisonItem {
  /** 항목 텍스트 */
  text: string
  /** 강조 여부 */
  highlight?: boolean
}

interface ComparisonBoxProps {
  /** Before 제목 */
  beforeTitle?: string
  /** After 제목 */
  afterTitle?: string
  /** Before 항목들 */
  beforeItems: ComparisonItem[]
  /** After 항목들 */
  afterItems: ComparisonItem[]
  /** 추가 CSS 클래스 */
  className?: string
}

/**
 * 비교 박스 컴포넌트 - Premium Gold Design
 * Before/After 비교를 골드 강조로 표현
 */
export function ComparisonBox({
  beforeTitle = '기존 방식',
  afterTitle = '럭키베리',
  beforeItems,
  afterItems,
  className = '',
}: ComparisonBoxProps) {
  const { ref, isInView } = useScrollAnimation({ threshold: 0.2 })

  return (
    <div
      ref={ref}
      className={`
        w-full
        scroll-fade-up ${isInView ? 'in-view' : ''}
        ${className}
      `}
    >
      <div className="grid grid-cols-2 gap-3">
        {/* Before 박스 */}
        <div className="p-4 bg-[#1A1A2E]/80 border border-white/10 rounded-xl">
          {/* 제목 */}
          <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
            <div className="flex items-center justify-center size-6 rounded-full bg-white/5">
              <X className="size-4 text-white/60" />
            </div>
            <span className="text-sm font-medium text-white/60">{beforeTitle}</span>
          </div>

          {/* 항목 리스트 */}
          <ul className="space-y-2.5">
            {beforeItems.map((item, index) => (
              <li
                key={index}
                className="flex items-start gap-2 text-sm text-white/60"
              >
                <span className="w-1.5 h-1.5 mt-2 rounded-full bg-white/20 flex-shrink-0" />
                <span className={item.highlight ? 'text-white/70' : ''}>
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* After 박스 - 골드 프리미엄 */}
        <div className="card-gold-premium p-4">
          {/* 제목 */}
          <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#C5A572]/20">
            <div className="flex items-center justify-center size-6 rounded-full bg-[#C5A572]/20">
              <Sparkles className="size-4 text-[#C5A572]" />
            </div>
            <span className="text-sm font-semibold text-[#D4B896]">{afterTitle}</span>
          </div>

          {/* 항목 리스트 */}
          <ul className="space-y-2.5">
            {afterItems.map((item, index) => (
              <li
                key={index}
                className="flex items-start gap-2 text-sm text-white/80"
              >
                <span className="check-gold size-5 mt-0.5 flex-shrink-0">
                  <Check className="size-3" />
                </span>
                <span className={item.highlight ? 'text-white font-medium' : ''}>
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

interface SimpleComparisonProps {
  /** 비교 타이틀 */
  title?: string
  /** 비교 설명 */
  description?: string
  /** Before 값/텍스트 */
  beforeValue: string
  /** After 값/텍스트 */
  afterValue: string
  /** Before 라벨 */
  beforeLabel?: string
  /** After 라벨 */
  afterLabel?: string
  /** 추가 CSS 클래스 */
  className?: string
}

/**
 * 간단한 비교 컴포넌트
 *
 * 두 값을 화살표로 연결하여 비교
 */
export function SimpleComparison({
  title,
  description,
  beforeValue,
  afterValue,
  beforeLabel = '기존',
  afterLabel = '럭키베리',
  className = '',
}: SimpleComparisonProps) {
  const { ref, isInView } = useScrollAnimation({ threshold: 0.3 })

  return (
    <div
      ref={ref}
      className={`
        w-full p-4
        bg-zinc-900/50 border border-zinc-800 rounded-xl
        scroll-fade-up ${isInView ? 'in-view' : ''}
        ${className}
      `}
    >
      {/* 타이틀 */}
      {title && (
        <h4 className="text-sm font-medium text-zinc-400 mb-3">{title}</h4>
      )}

      {/* 비교 영역 */}
      <div className="flex items-center justify-center gap-3">
        {/* Before */}
        <div className="text-center">
          <div className="text-xs text-zinc-500 mb-1">{beforeLabel}</div>
          <div className="text-lg text-zinc-500 line-through">{beforeValue}</div>
        </div>

        {/* 화살표 */}
        <svg
          className="size-6 text-rose flex-shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 7l5 5m0 0l-5 5m5-5H6"
          />
        </svg>

        {/* After */}
        <div className="text-center">
          <div className="text-xs text-rose mb-1">{afterLabel}</div>
          <div className="text-lg font-bold text-white">{afterValue}</div>
        </div>
      </div>

      {/* 설명 */}
      {description && (
        <p className="mt-3 text-xs text-zinc-500 text-center">{description}</p>
      )}
    </div>
  )
}

export default ComparisonBox
