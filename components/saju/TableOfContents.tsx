'use client'

import { cn } from '@/lib/utils'
import { ChevronRight } from 'lucide-react'
import type { TableOfContentsProps } from './types'

/**
 * TableOfContents - 목차 컴포넌트
 *
 * 리포트의 섹션 목록을 표시하고 클릭 시 해당 섹션으로 이동
 *
 * @param items - 목차 항목 목록
 * @param onItemClick - 항목 클릭 핸들러
 * @param className - 추가 스타일 클래스
 */
export function TableOfContents({
  items,
  onItemClick,
  className,
}: TableOfContentsProps) {
  const handleClick = (id: string) => {
    // 클릭 핸들러가 있으면 호출
    if (onItemClick) {
      onItemClick(id)
    }

    // 해당 섹션으로 스크롤
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <nav className={cn('w-full', className)}>
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => handleClick(item.id)}
              className={cn(
                'w-full flex items-center justify-between',
                'py-3 px-4 rounded-lg',
                'bg-gray-50 hover:bg-gray-100',
                'transition-colors duration-200',
                'text-left'
              )}
            >
              <span className="text-base font-medium text-gray-800">
                {item.title}
              </span>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default TableOfContents