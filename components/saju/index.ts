/**
 * Saju Components
 * 사주 관련 UI 컴포넌트 barrel export
 */

// Components
export { SajuCard } from './SajuCard'
export { SajuGrid } from './SajuGrid'
export { DaeunTimeline } from './DaeunTimeline'
export { SajuReportSection } from './SajuReportSection'
export { TableOfContents } from './TableOfContents'

// Types
export type {
  Ohang,
  CheonganHanja,
  JijiHanja,
  CheonganData,
  JijiData,
  PillarData,
  SajuPillars,
  DaeunItem,
  TocItem,
  SajuCardSize,
  SajuCardProps,
  SajuGridProps,
  DaeunTimelineProps,
  SajuReportSectionProps,
  TableOfContentsProps,
} from './types'

// Constants
export {
  OHANG_STYLES,
  OHANG_BG_COLORS,
  OHANG_TEXT_COLORS,
  OHANG_ENGLISH,
  CARD_SIZE_STYLES,
  CARD_FONT_STYLES,
  PILLAR_LABELS,
  PILLAR_ORDER,
} from './constants'

// Utils (백엔드 데이터 변환)
export {
  // 변환 함수
  convertSaju,
  convertDaeunList,
  convertL1Result,
  convertPillar,
  convertDaeun,
  parseCheongan,
  parseJiji,
  splitGanji,
  // 헬퍼 함수
  calculateAge,
  ohangToEnglish,
  englishToOhang,
  // 매핑 상수
  CHEONGAN_HANGUL_TO_HANJA,
  CHEONGAN_HANJA_TO_HANGUL,
  JIJI_HANGUL_TO_HANJA,
  JIJI_HANJA_TO_HANGUL,
  CHEONGAN_TO_OHANG,
  JIJI_TO_OHANG,
} from './utils'

// API 타입 (백엔드 응답)
export type {
  ApiPillarOutput,
  ApiSajuOutput,
  ApiDaeunOutput,
  ApiL1Result,
} from './utils'