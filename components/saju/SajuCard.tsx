'use client'

import { cn } from '@/lib/utils'
import type { SajuCardProps } from './types'
import { OHANG_STYLES, CARD_SIZE_STYLES, CARD_FONT_STYLES } from './constants'

/**
 * SajuCard - 사주 카드 컴포넌트
 *
 * 천간/지지의 한자와 오행을 시각적으로 표현하는 카드
 *
 * @param hanja - 표시할 한자 (예: 甲, 乙, 子, 丑 등)
 * @param ohang - 오행 (목, 화, 토, 금, 수)
 * @param sibshin - 십신 (선택적, lg 사이즈에서만 표시)
 * @param size - 카드 크기 (sm: 30x30, md: 50x58, lg: 77x88)
 * @param className - 추가 스타일 클래스
 */
export function SajuCard({
  hanja,
  ohang,
  sibshin,
  size = 'lg',
  className,
}: SajuCardProps) {
  const ohangStyle = OHANG_STYLES[ohang]
  const sizeStyle = CARD_SIZE_STYLES[size]
  const fontStyle = CARD_FONT_STYLES[size]

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center',
        ohangStyle,
        sizeStyle,
        className
      )}
    >
      {/* 십신 - lg 사이즈에서만 표시 */}
      {size === 'lg' && sibshin && (
        <span className={cn('leading-tight', fontStyle.sibshin)}>
          {sibshin}
        </span>
      )}

      {/* 한자 */}
      <span className={cn('leading-none', fontStyle.hanja)}>
        {hanja}
      </span>
    </div>
  )
}

export default SajuCard