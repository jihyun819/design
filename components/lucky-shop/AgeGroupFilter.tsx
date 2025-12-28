'use client'

/**
 * AgeGroupFilter 컴포넌트
 *
 * 나이대별 필터 (10대/20대/30~40대/50대+)
 */

import { cn } from '@/lib/utils'
import { AGE_GROUP_LABELS, type AgeGroup } from '@/types/lucky-shop'

const AGE_GROUPS: AgeGroup[] = ['all', 'teen', 'young', 'middle', 'senior']

interface AgeGroupFilterProps {
  selected: AgeGroup
  onSelect: (ageGroup: AgeGroup) => void
  className?: string
}

export function AgeGroupFilter({ selected, onSelect, className }: AgeGroupFilterProps) {
  return (
    <div className={cn('flex gap-2 overflow-x-auto no-scrollbar', className)}>
      {AGE_GROUPS.map((group) => (
        <button
          key={group}
          onClick={() => onSelect(group)}
          className={cn(
            'flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200',
            'border focus:outline-none',
            selected === group
              ? 'bg-[#C5A572] text-[#0D0D1A] border-transparent'
              : 'bg-[#1A1A2E] text-[#9B9BAB] border-[#C5A572]/20 hover:text-[#F5EFE6] hover:border-[#C5A572]/40'
          )}
        >
          {AGE_GROUP_LABELS[group]}
        </button>
      ))}
    </div>
  )
}

export default AgeGroupFilter
