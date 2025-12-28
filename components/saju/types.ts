/**
 * Saju Component Types
 * 사주 컴포넌트를 위한 타입 정의
 */

/** 오행 (Five Elements) */
export type Ohang = '목' | '화' | '토' | '금' | '수'

/** 천간 한자 (Heavenly Stems) */
export type CheonganHanja =
  | '甲'
  | '乙'
  | '丙'
  | '丁'
  | '戊'
  | '己'
  | '庚'
  | '辛'
  | '壬'
  | '癸'

/** 지지 한자 (Earthly Branches) */
export type JijiHanja =
  | '子'
  | '丑'
  | '寅'
  | '卯'
  | '辰'
  | '巳'
  | '午'
  | '未'
  | '申'
  | '酉'
  | '戌'
  | '亥'

/** 천간 데이터 */
export interface CheonganData {
  hanja: string
  hangul: string
  ohang: Ohang
  sibshin?: string
}

/** 지지 데이터 */
export interface JijiData {
  hanja: string
  hangul: string
  ohang: Ohang
  sibshin?: string
}

/** 기둥 데이터 (천간 + 지지) */
export interface PillarData {
  cheongan: CheonganData
  jiji: JijiData
}

/** 사주 4주 (년주, 월주, 일주, 시주) */
export interface SajuPillars {
  year: PillarData
  month: PillarData
  day: PillarData
  hour: PillarData
}

/** 대운 항목 */
export interface DaeunItem {
  startAge: number
  cheongan: {
    hanja: string
    ohang: Ohang
  }
  jiji: {
    hanja: string
    ohang: Ohang
  }
  isCurrent?: boolean
}

/** 목차 항목 */
export interface TocItem {
  id: string
  title: string
}

/** SajuCard 크기 */
export type SajuCardSize = 'sm' | 'md' | 'lg'

/** SajuCard Props */
export interface SajuCardProps {
  hanja: string
  ohang: Ohang
  sibshin?: string
  size?: SajuCardSize
  className?: string
}

/** SajuGrid Props */
export interface SajuGridProps {
  pillars: SajuPillars
  showLabels?: boolean
  className?: string
}

/** DaeunTimeline Props */
export interface DaeunTimelineProps {
  daeunList: DaeunItem[]
  currentAge?: number
  className?: string
}

/** SajuReportSection Props */
export interface SajuReportSectionProps {
  title: string
  children: React.ReactNode
  className?: string
}

/** TableOfContents Props */
export interface TableOfContentsProps {
  items: TocItem[]
  onItemClick?: (id: string) => void
  className?: string
}
