'use client'

import { cn } from '@/lib/utils'
import type { SajuGridProps } from './types'
import { PILLAR_LABELS, PILLAR_ORDER } from './constants'
import { SajuCard } from './SajuCard'

/**
 * SajuGrid - 사주 4주 그리드 컴포넌트
 *
 * 년주, 월주, 일주, 시주를 3행 4열 그리드로 표시
 * - 1행: 라벨 (시/일/월/년)
 * - 2행: 천간 카드 4개
 * - 3행: 지지 카드 4개
 *
 * @param pillars - 사주 4주 데이터
 * @param showLabels - 라벨 표시 여부 (기본: true)
 * @param className - 추가 스타일 클래스
 */
export function SajuGrid({ pillars, showLabels = true, className }: SajuGridProps) {
  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      {/* 라벨 행 */}
      {showLabels && (
        <div className="grid grid-cols-4 gap-2.5">
          {PILLAR_ORDER.map((key) => (
            <div
              key={`label-${key}`}
              className="flex items-center justify-center text-sm text-gray-500"
            >
              {PILLAR_LABELS[key]}
            </div>
          ))}
        </div>
      )}

      {/* 천간 행 */}
      <div className="grid grid-cols-4 gap-2.5">
        {PILLAR_ORDER.map((key) => {
          const pillar = pillars[key]
          return (
            <SajuCard
              key={`cheongan-${key}`}
              hanja={pillar.cheongan.hanja}
              ohang={pillar.cheongan.ohang}
              sibshin={pillar.cheongan.sibshin}
              size="lg"
            />
          )
        })}
      </div>

      {/* 지지 행 */}
      <div className="grid grid-cols-4 gap-2.5">
        {PILLAR_ORDER.map((key) => {
          const pillar = pillars[key]
          return (
            <SajuCard
              key={`jiji-${key}`}
              hanja={pillar.jiji.hanja}
              ohang={pillar.jiji.ohang}
              sibshin={pillar.jiji.sibshin}
              size="lg"
            />
          )
        })}
      </div>
    </div>
  )
}

export default SajuGrid