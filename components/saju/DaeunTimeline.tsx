'use client'

import { cn } from '@/lib/utils'
import type { DaeunTimelineProps, DaeunItem } from './types'
import { SajuCard } from './SajuCard'

/**
 * DaeunTimelineItem - 대운 타임라인 개별 항목
 */
function DaeunTimelineItem({
  item,
  isCurrentAge,
}: {
  item: DaeunItem
  isCurrentAge: boolean
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-1 flex-shrink-0',
        isCurrentAge && 'relative'
      )}
    >
      {/* 현재 나이 표시 */}
      {isCurrentAge && (
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <span className="text-xs font-medium text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full">
            현재
          </span>
        </div>
      )}

      {/* 시작 나이 */}
      <span className="text-sm text-gray-600 font-medium">
        {item.startAge}세
      </span>

      {/* 천간/지지 카드 (세로 배열) */}
      <div className="flex flex-col gap-1">
        <SajuCard
          hanja={item.cheongan.hanja}
          ohang={item.cheongan.ohang}
          size="sm"
        />
        <SajuCard
          hanja={item.jiji.hanja}
          ohang={item.jiji.ohang}
          size="sm"
        />
      </div>
    </div>
  )
}

/**
 * DaeunTimeline - 대운 타임라인 컴포넌트
 *
 * 대운의 흐름을 가로 스크롤 타임라인으로 표시
 * 각 항목은 시작 나이와 천간/지지 카드로 구성
 *
 * @param daeunList - 대운 목록
 * @param currentAge - 현재 나이 (해당 대운 강조 표시)
 * @param className - 추가 스타일 클래스
 */
export function DaeunTimeline({
  daeunList,
  currentAge,
  className,
}: DaeunTimelineProps) {
  /**
   * 현재 나이에 해당하는 대운인지 확인
   */
  const isCurrentDaeun = (item: DaeunItem, index: number): boolean => {
    if (currentAge === undefined) return item.isCurrent ?? false

    const nextItem = daeunList[index + 1]
    const endAge = nextItem ? nextItem.startAge - 1 : item.startAge + 9

    return currentAge >= item.startAge && currentAge <= endAge
  }

  return (
    <div className={cn('w-full', className)}>
      {/* 가로 스크롤 컨테이너 */}
      <div className="overflow-x-auto pb-2 -mx-6 px-6">
        <div className="flex gap-4 pt-6">
          {daeunList.map((item, index) => (
            <DaeunTimelineItem
              key={`daeun-${item.startAge}`}
              item={item}
              isCurrentAge={isCurrentDaeun(item, index)}
            />
          ))}
        </div>
      </div>

      {/* 스크롤 힌트 (선택적) */}
      <div className="mt-2 flex justify-center">
        <span className="text-xs text-gray-400">
          좌우로 스크롤하여 더 보기
        </span>
      </div>
    </div>
  )
}

export default DaeunTimeline