/**
 * 보고서 관련 타입 정의
 *
 * 백엔드 section_definitions.json과 동기화된 타입 포함
 */

// =============================================================================
// 기본 타입
// =============================================================================

export type ReportStatus = 'pending' | 'processing' | 'completed' | 'failed'

/**
 * 상품 타입 (section_type)
 * - basic은 상품이 아닌 공통 기반 (단독 판매 X)
 */
export type SectionType = 'wealth' | 'career' | 'love' | 'health' | 'yearly'

/**
 * 모든 섹션 타입 (basic 포함)
 */
export type AllSectionType = 'basic' | SectionType

/**
 * 섹션 타입인지 확인
 */
export function isSectionType(value: string): value is SectionType {
  return ['wealth', 'career', 'love', 'health', 'yearly'].includes(value)
}

// =============================================================================
// 상품 메타데이터
// =============================================================================

/**
 * 상품 메타데이터
 */
export const PRODUCT_META: Record<SectionType, { name: string; color: string; icon: string }> = {
  wealth: { name: '재물운', color: '#FFD700', icon: '💰' },
  career: { name: '직업운', color: '#4169E1', icon: '💼' },
  love: { name: '애정운', color: '#FF69B4', icon: '💕' },
  health: { name: '건강운', color: '#32CD32', icon: '🏥' },
  yearly: { name: '신년운세', color: '#FF4500', icon: '🎊' },
}

/**
 * 상품 이름 가져오기
 */
export function getProductName(sectionType: SectionType): string {
  return PRODUCT_META[sectionType]?.name || sectionType
}

/**
 * 상품 색상 가져오기
 */
export function getProductColor(sectionType: SectionType): string {
  return PRODUCT_META[sectionType]?.color || '#888888'
}

// =============================================================================
// 보고서 콘텐츠 구조 (Macro/Meso/Micro)
// =============================================================================

/**
 * 섹션 콘텐츠 (Macro/Meso/Micro 구조)
 */
export interface SectionContentStructured {
  title: string
  macro: string // 한 줄 요약 (20~30자)
  meso: string // 3줄 핵심 포인트
  micro: string // 상세 서술 (2000~3000자)
}

/**
 * 생년월일시 정보
 */
export interface BirthInfo {
  solar: string // 양력 생년월일
  lunar?: string // 음력 생년월일
  time: string // 출생 시간
  gender: 'male' | 'female'
}

/**
 * 최종 보고서 (백엔드 응답 형식)
 */
export interface FinalReportResponse {
  header: string
  user_name: string
  birth_info: BirthInfo
  manse_summary: string // 사주 팔자 요약 (예: "甲午 己卯 丙申 癸巳")
  daeun_summary: string // 현재 대운 요약
  sections: {
    id: number
    section_type: AllSectionType
    content: SectionContentStructured
    raw_data?: Record<string, unknown>
  }[]
  summary?: SectionContentStructured // 전체 요약 (Optional)
  metadata?: Record<string, unknown>
}

// =============================================================================
// 상품별 항목 ID 타입
// =============================================================================

/** 기본 분석 항목 ID */
export type BasicItemId = 'saju_overview' | 'ilju_analysis' | 'strength' | 'yongshin' | 'ohang_distribution' | 'personality'

/** 재물운 항목 ID */
export type WealthItemId = 'wealth_path' | 'wealth_tendency' | 'investment_aptitude' | 'money_management' | 'wealth_timing'

/** 직업운 항목 ID */
export type CareerItemId = 'career_aptitude' | 'suitable_fields' | 'work_style' | 'career_growth' | 'career_timing'

/** 애정운 항목 ID */
export type LoveItemId = 'love_tendency' | 'ideal_partner' | 'compatibility_points' | 'relationship_pattern' | 'love_timing'

/** 건강운 항목 ID */
export type HealthItemId = 'constitution' | 'weak_organs' | 'health_management' | 'mental_health' | 'health_timing'

/** 신년운세 항목 ID */
export type YearlyItemId = 'year_theme' | 'year_overview' | 'monthly_fortune' | 'yearly_wealth' | 'yearly_career' | 'yearly_love' | 'yearly_health' | 'lucky_elements'

// =============================================================================
// 기존 타입 (DB/API 호환)
// =============================================================================

export interface Report {
  id: string
  user_id: string
  customer_info_id: string
  category_id: string | null
  status: ReportStatus
  error_message?: string | null
  created_at: string
  updated_at: string
  completed_at?: string | null
  reopen_until?: string | null
}

export interface ReportSection {
  id: string
  report_id: string
  section_title: string
  content: string
  display_order: number
  created_at: string
}

export interface ReportWithSections extends Report {
  sections: ReportSection[]
  customer_info?: CustomerInfoBasic
  category?: ProductCategory | null
}

export interface CustomerInfoBasic {
  id: string
  name: string
  birth_date: string
  birth_time: string
  is_lunar: boolean
  gender: 'male' | 'female'
}

export interface ProductCategory {
  id: string
  name: string
  description?: string
}

// 보고서 카드 표시용 타입
export interface ReportCardData {
  id: string
  categoryName: string
  status: ReportStatus
  createdAt: string
  completedAt?: string | null
  reopenUntil?: string | null
  customerName?: string
}

// 보고서 카드 + 리뷰 상태 (마이페이지 UX 개선용)
export interface ReportCardWithReview extends ReportCardData {
  reviewStatus?: {
    internal: {
      hasReview: boolean
      rating?: number
    }
    external: {
      hasReview: boolean
      status?: 'pending' | 'approved' | 'rejected'
      pointsEarned?: number | null
    }
  }
}

// 보고서 상세 보기 타입
export interface ReportDetail extends Report {
  payment_id: string
  order_id: string
  amount: number
  product_name: string
  sections: {
    id: string
    title: string
    content: string
    order: number
    category_id: string | null
  }[]
  customer_info?: CustomerInfoBasic
  category?: ProductCategory | null
  saju_data?: SajuData | null
  topic_recommendations?: TopicRecommendation[] | null // 주제 추천 (yearly 상품 전용)
  // L3 콘텐츠 (라이프스타일 큐레이션, 상품 추천, 대화형 질문)
  lifestyle_curations?: LifestyleCuration[] | null
  shop_recommendations?: ShopRecommendation[] | null
  interactive_questions?: InteractiveQuestion[] | null
}

// =============================================================================
// L3 콘텐츠 타입 (라이프스타일 큐레이션, 상품 추천, 대화형 질문)
// =============================================================================

/** 라이프스타일 카테고리 */
export type LifestyleCategory = 'food' | 'color' | 'direction' | 'number' | 'time' | 'activity' | 'place'

/** 라이프스타일 큐레이션 */
export interface LifestyleCuration {
  category: LifestyleCategory
  recommendation: string
  reason: string
  ohaeng_basis: string
  priority: number
}

/** 상품 추천 */
export interface ShopRecommendation {
  product_id: string
  product_name: string
  match_reason: string
  match_score: number
  ohaeng_match: string
  price: number
  image_url: string
}

/** 질문 타입 */
export type QuestionType = 'career' | 'relationship' | 'wealth' | 'health' | 'timing' | 'general'

/** 질문 선택지 */
export interface QuestionOption {
  value: number
  label: string
}

/** 대화형 질문 */
export interface InteractiveQuestion {
  id?: string
  question_type: QuestionType
  question_text: string
  suggested_answer: string
  context_keys: string[]
  is_premium: boolean
  /** 동적 질문 여부 (AI 생성) */
  is_dynamic?: boolean
  /** 가설 타입 (동적 질문용) */
  hypothesis_type?: string
  /** 선택지 목록 (동적 질문용) */
  options?: QuestionOption[]
}

// =============================================================================
// 사주 데이터 (L1 결과)
// =============================================================================

/** 간지 (천간+지지) */
export interface PillarOutput {
  gan: string        // 천간 한글 (예: "갑")
  ji: string         // 지지 한글 (예: "자")
  ganji: string      // 간지 조합 (예: "갑자")
  ganji_hanja?: string // 간지 한자 (예: "甲子")
}

/** 사주팔자 */
export interface SajuOutput {
  year_pillar: PillarOutput
  month_pillar: PillarOutput
  day_pillar: PillarOutput
  hour_pillar: PillarOutput
}

/** 대운 */
export interface DaeunOutput {
  ganji: string      // 대운 간지 (예: "을사")
  start_age: number  // 시작 나이
  end_age: number    // 종료 나이
  is_favorable: boolean
  summary: string
}

/** L1 만세력 결과 */
export interface SajuData {
  saju: SajuOutput
  daeun: DaeunOutput[]
  daeun_start_age: number
  daeun_direction: string // "순행" | "역행"
}

// =============================================================================
// 주제 추천 (Topic Recommendations)
// =============================================================================

/** 주제 도메인 */
export type TopicDomain = 'wealth' | 'career' | 'love' | 'health' | 'study'

/** 주제 추천 */
export interface TopicRecommendation {
  domain: TopicDomain
  score: number // 0.0 ~ 1.0
  reasons: string[] // 추천 이유들
  source: 'myeongli' | 'zami' | 'both' // 점수 출처
}

