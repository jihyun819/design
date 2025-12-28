/**
 * Saju Component Constants
 * 사주 컴포넌트를 위한 상수 정의
 */

import type { Ohang, SajuCardSize } from './types'

/**
 * 오행별 Tailwind 스타일
 * Figma 디자인 토큰 기반:
 * - 목(wood): #53A740 -> bg-green-600
 * - 화(fire): #FF6319 -> bg-orange-500
 * - 토(earth): #FFA830 -> bg-amber-500
 * - 금(metal): #F3F3F3 -> bg-gray-100
 * - 수(water): #3E3C3A -> bg-gray-800
 */
export const OHANG_STYLES: Record<Ohang, string> = {
  목: 'bg-green-600 text-white',
  화: 'bg-orange-500 text-white',
  토: 'bg-amber-500 text-white',
  금: 'bg-gray-100 text-gray-700',
  수: 'bg-gray-800 text-white',
} as const

/**
 * 오행별 배경색 (개별 사용 시)
 */
export const OHANG_BG_COLORS: Record<Ohang, string> = {
  목: 'bg-green-600',
  화: 'bg-orange-500',
  토: 'bg-amber-500',
  금: 'bg-gray-100',
  수: 'bg-gray-800',
} as const

/**
 * 오행별 텍스트 색상 (개별 사용 시)
 */
export const OHANG_TEXT_COLORS: Record<Ohang, string> = {
  목: 'text-white',
  화: 'text-white',
  토: 'text-white',
  금: 'text-gray-700',
  수: 'text-white',
} as const

/**
 * 오행 한글-영문 매핑
 */
export const OHANG_ENGLISH: Record<Ohang, string> = {
  목: 'wood',
  화: 'fire',
  토: 'earth',
  금: 'metal',
  수: 'water',
} as const

/**
 * SajuCard 크기별 스타일
 * Figma 디자인 토큰 기반:
 * - lg: 77x88px, rounded-lg (8px)
 * - md: 50x58px, rounded-md (6px)
 * - sm: 30x30px, rounded (4px)
 */
export const CARD_SIZE_STYLES: Record<SajuCardSize, string> = {
  lg: 'w-[77px] h-[88px] rounded-lg',
  md: 'w-[50px] h-[58px] rounded-md',
  sm: 'w-[30px] h-[30px] rounded',
} as const

/**
 * SajuCard 크기별 폰트 스타일
 */
export const CARD_FONT_STYLES: Record<SajuCardSize, { hanja: string; sibshin: string }> = {
  lg: {
    hanja: 'text-[28px] font-semibold',
    sibshin: 'text-sm',
  },
  md: {
    hanja: 'text-xl font-semibold',
    sibshin: 'text-xs',
  },
  sm: {
    hanja: 'text-sm font-medium',
    sibshin: '',
  },
} as const

/**
 * 기둥 라벨 (년/월/일/시)
 */
export const PILLAR_LABELS = {
  year: '년',
  month: '월',
  day: '일',
  hour: '시',
} as const

/**
 * 기둥 순서 (시주부터 년주까지)
 */
export const PILLAR_ORDER = ['hour', 'day', 'month', 'year'] as const