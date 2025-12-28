'use client'

/**
 * OhaengTabs 컴포넌트
 *
 * 오행(木火土金水) 기반 탭 필터
 * 각 오행별 고유 색상과 아이콘을 활용한 시각적 구분
 */

import { cn } from '@/lib/utils'
import { OHAENG_INFO, type Ohaeng } from '@/types/lucky-shop'

// 오행 + 전체 탭 순서
const OHAENG_TABS: (Ohaeng | 'all')[] = ['all', '목', '화', '토', '금', '수']

interface OhaengTabsProps {
  selected: Ohaeng | 'all'
  onSelect: (ohaeng: Ohaeng | 'all') => void
  className?: string
}

export function OhaengTabs({ selected, onSelect, className }: OhaengTabsProps) {
  return (
    <div className={cn('w-full', className)}>
      {/* 탭 컨테이너 - 가로 스크롤 */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {OHAENG_TABS.map((tab) => {
          const isAll = tab === 'all'
          const info = isAll ? null : OHAENG_INFO[tab]
          const isSelected = selected === tab

          return (
            <button
              key={tab}
              onClick={() => onSelect(tab)}
              className={cn(
                'flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                'border focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0D0D1A]',
                isSelected
                  ? isAll
                    ? 'bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#0D0D1A] border-transparent shadow-lg shadow-[#C5A572]/20'
                    : cn(
                        'text-[#0D0D1A] border-transparent shadow-lg',
                        // 오행별 선택 스타일
                        tab === '목' && 'bg-gradient-to-r from-green-500 to-green-400 shadow-green-500/20',
                        tab === '화' && 'bg-gradient-to-r from-red-500 to-red-400 shadow-red-500/20',
                        tab === '토' && 'bg-gradient-to-r from-yellow-500 to-yellow-400 shadow-yellow-500/20',
                        tab === '금' && 'bg-gradient-to-r from-gray-300 to-gray-200 shadow-gray-300/20',
                        tab === '수' && 'bg-gradient-to-r from-blue-500 to-blue-400 shadow-blue-500/20'
                      )
                  : cn(
                      'bg-[#1A1A2E] text-[#9B9BAB] hover:text-[#F5EFE6]',
                      isAll
                        ? 'border-[#C5A572]/30 hover:border-[#C5A572]/50'
                        : cn(
                            'hover:bg-[#252540]',
                            // 오행별 비선택 스타일
                            tab === '목' && 'border-green-500/30 hover:border-green-500/50',
                            tab === '화' && 'border-red-500/30 hover:border-red-500/50',
                            tab === '토' && 'border-yellow-500/30 hover:border-yellow-500/50',
                            tab === '금' && 'border-gray-300/30 hover:border-gray-300/50',
                            tab === '수' && 'border-blue-500/30 hover:border-blue-500/50'
                          )
                    ),
                // 포커스 링 색상
                isAll
                  ? 'focus:ring-[#C5A572]/50'
                  : tab === '목'
                    ? 'focus:ring-green-500/50'
                    : tab === '화'
                      ? 'focus:ring-red-500/50'
                      : tab === '토'
                        ? 'focus:ring-yellow-500/50'
                        : tab === '금'
                          ? 'focus:ring-gray-300/50'
                          : 'focus:ring-blue-500/50'
              )}
            >
              {/* 아이콘/이모지 */}
              <span className="text-base">
                {isAll ? '✨' : info?.icon}
              </span>

              {/* 라벨 */}
              <span className="whitespace-nowrap">
                {isAll ? '전체' : `${info?.name}(${info?.hanja})`}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default OhaengTabs
