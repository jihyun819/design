'use client'

import { cn } from '@/lib/utils'
import type { SajuReportSectionProps } from './types'

/**
 * SajuReportSection - 사주 리포트 섹션 컴포넌트
 *
 * 리포트의 각 섹션을 일관된 스타일로 표시
 * - 제목: 28px, semibold
 * - 본문: 17px, line-height 180%
 * - 패딩: 상하 36px, 좌우 24px
 *
 * @param title - 섹션 제목
 * @param children - 섹션 내용
 * @param className - 추가 스타일 클래스
 */
export function SajuReportSection({
  title,
  children,
  className,
}: SajuReportSectionProps) {
  return (
    <section
      className={cn(
        'py-9 px-6',
        className
      )}
    >
      {/* 섹션 제목 */}
      <h2 className="text-[28px] font-semibold text-gray-900 leading-tight mb-6">
        {title}
      </h2>

      {/* 섹션 내용 */}
      <div className="text-[17px] leading-loose text-gray-700">
        {children}
      </div>
    </section>
  )
}

export default SajuReportSection