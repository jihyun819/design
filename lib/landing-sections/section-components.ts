/**
 * 랜딩 페이지 섹션 컴포넌트 매핑 테이블
 *
 * DB의 section_key와 React 컴포넌트를 매핑합니다.
 * display_order와 is_active 기반 동적 렌더링을 지원합니다.
 */

import type { ComponentType } from 'react'
import type { LandingSectionRow } from '@/types/landing-sections'
import type { ProductPricing } from '@/types/landing'

// =============================================================================
// Section Props Types
// =============================================================================

/**
 * 섹션 공통 Props - DB content 전달
 */
export interface BaseSectionProps {
  content?: Record<string, unknown>
}

/**
 * 가격 정보가 필요한 섹션 Props
 */
export interface PricingSectionProps extends BaseSectionProps {
  pricing: ProductPricing
}

// =============================================================================
// Section Component Types
// =============================================================================

/**
 * DB에서 관리되는 동적 섹션 타입
 */
export type DynamicSectionKey =
  | 'hero'
  | 'empathy'
  | 'problem1'
  | 'problem2'
  | 'yongshin_limit'
  | 'differentiators'
  | 'report_preview'
  | 'report_structure'
  | 'team_story'
  | 'testimonials'
  | 'pricing'
  | 'faq'

/**
 * DB에 없고 고정 위치에 렌더링되는 섹션 타입
 */
export type FixedSectionKey =
  | 'social_proof_bar'
  | 'process_timeline'
  | 'stat_grid'

/**
 * 모든 섹션 키 타입
 */
export type SectionKey = DynamicSectionKey | FixedSectionKey

// =============================================================================
// Section Registry Configuration
// =============================================================================

/**
 * 섹션 레지스트리 항목
 */
export interface SectionRegistryEntry {
  /** 섹션 키 */
  key: SectionKey
  /** 컴포넌트 이름 (lazy import용) */
  componentName: string
  /** 가격 정보 필요 여부 */
  requiresPricing: boolean
  /** DB 관리 여부 (false면 고정 위치 렌더링) */
  isDynamic: boolean
  /** 고정 위치 섹션의 경우, 어떤 섹션 다음에 렌더링할지 (동적 또는 다른 고정 섹션) */
  renderAfter?: SectionKey
  /** 클라이언트 컴포넌트 여부 */
  isClientComponent: boolean
  /** 기본 props (고정 섹션용) */
  defaultProps?: Record<string, unknown>
}

/**
 * 섹션 레지스트리 - 모든 섹션 정보를 담는 설정 객체
 */
export const SECTION_REGISTRY: Record<SectionKey, SectionRegistryEntry> = {
  // ==========================================================================
  // DB 관리 동적 섹션
  // ==========================================================================
  hero: {
    key: 'hero',
    componentName: 'HeroSection',
    requiresPricing: true,
    isDynamic: true,
    isClientComponent: true,
  },
  empathy: {
    key: 'empathy',
    componentName: 'EmpathySection',
    requiresPricing: false,
    isDynamic: true,
    isClientComponent: false,
  },
  problem1: {
    key: 'problem1',
    componentName: 'ProblemSection',
    requiresPricing: false,
    isDynamic: true,
    isClientComponent: false,
  },
  problem2: {
    key: 'problem2',
    componentName: 'ProblemSection',
    requiresPricing: false,
    isDynamic: true,
    isClientComponent: false,
  },
  yongshin_limit: {
    key: 'yongshin_limit',
    componentName: 'YongshinLimitSection',
    requiresPricing: false,
    isDynamic: true,
    isClientComponent: false,
  },
  differentiators: {
    key: 'differentiators',
    componentName: 'DifferentiatorSection',
    requiresPricing: false,
    isDynamic: true,
    isClientComponent: false,
  },
  report_preview: {
    key: 'report_preview',
    componentName: 'ReportPreviewSection',
    requiresPricing: false,
    isDynamic: true,
    isClientComponent: false,
  },
  report_structure: {
    key: 'report_structure',
    componentName: 'ReportStructureSection',
    requiresPricing: false,
    isDynamic: true,
    isClientComponent: false,
  },
  team_story: {
    key: 'team_story',
    componentName: 'TeamStorySection',
    requiresPricing: true,
    isDynamic: true,
    isClientComponent: false,
  },
  testimonials: {
    key: 'testimonials',
    componentName: 'TestimonialsSection',
    requiresPricing: false,
    isDynamic: true,
    isClientComponent: false,
  },
  pricing: {
    key: 'pricing',
    componentName: 'PricingSection',
    requiresPricing: true,
    isDynamic: true,
    isClientComponent: true,
  },
  faq: {
    key: 'faq',
    componentName: 'FAQSection',
    requiresPricing: false,
    isDynamic: true,
    isClientComponent: true,
  },

  // ==========================================================================
  // 고정 위치 섹션 (DB에서 관리하지 않음)
  // ==========================================================================
  social_proof_bar: {
    key: 'social_proof_bar',
    componentName: 'SocialProofBar',
    requiresPricing: false,
    isDynamic: false,
    renderAfter: 'hero',
    isClientComponent: true,
    defaultProps: {
      totalCount: 2847,
      satisfactionRate: 97,
      averageRating: 4.8,
    },
  },
  process_timeline: {
    key: 'process_timeline',
    componentName: 'ProcessTimeline',
    requiresPricing: false,
    isDynamic: false,
    renderAfter: 'report_preview',
    isClientComponent: true,
    defaultProps: {
      title: '간단한 3단계',
      totalDuration: '3분',
      steps: [
        {
          title: '정보 입력',
          description: '생년월일, 태어난 시간 입력',
          duration: '30초',
          completed: true,
        },
        {
          title: '결제 완료',
          description: '안전한 토스페이먼츠 결제',
          duration: '1분',
          completed: true,
        },
        {
          title: '리포트 확인',
          description: 'AI 분석 완료 후 즉시 열람',
          duration: '1분 30초',
          completed: false,
        },
      ],
    },
  },
  stat_grid: {
    key: 'stat_grid',
    componentName: 'StatGrid',
    requiresPricing: false,
    isDynamic: false,
    renderAfter: 'process_timeline',
    isClientComponent: true,
    defaultProps: {
      columns: 2,
      stats: [
        { value: 15, suffix: '년+', label: '실전 경력' },
        { value: 2847, suffix: '명', label: '누적 상담' },
        { value: 97, suffix: '%', label: '만족도' },
        { value: 4.8, decimals: 1, label: '평균 별점' },
      ],
    },
  },
}

// =============================================================================
// Helper Functions
// =============================================================================

/**
 * DB 섹션 데이터를 동적 섹션 키 목록으로 변환
 */
export function getSectionKeysFromDb(sections: LandingSectionRow[]): DynamicSectionKey[] {
  return sections
    .filter((section) => section.section_key in SECTION_REGISTRY)
    .map((section) => section.section_key as DynamicSectionKey)
}

/**
 * 특정 섹션 이후에 렌더링할 고정 섹션들을 찾음
 * (체이닝 지원: 고정 섹션 뒤에 다른 고정 섹션도 가능)
 */
export function getFixedSectionsAfter(sectionKey: SectionKey): FixedSectionKey[] {
  const result: FixedSectionKey[] = []

  // 현재 섹션 뒤에 렌더링할 고정 섹션 찾기
  const directChildren = (Object.values(SECTION_REGISTRY) as SectionRegistryEntry[])
    .filter(
      (entry): entry is SectionRegistryEntry & { key: FixedSectionKey } =>
        !entry.isDynamic && entry.renderAfter === sectionKey
    )
    .map((entry) => entry.key)

  // 재귀적으로 체이닝된 고정 섹션들 수집
  for (const childKey of directChildren) {
    result.push(childKey)
    // 이 고정 섹션 뒤에 또 다른 고정 섹션이 있는지 확인
    const grandChildren = getFixedSectionsAfter(childKey)
    result.push(...grandChildren)
  }

  return result
}

/**
 * 섹션이 가격 정보를 필요로 하는지 확인
 */
export function sectionRequiresPricing(key: SectionKey): boolean {
  return SECTION_REGISTRY[key]?.requiresPricing ?? false
}

/**
 * 모든 동적 섹션 키 목록
 */
export function getDynamicSectionKeys(): DynamicSectionKey[] {
  return (Object.values(SECTION_REGISTRY) as SectionRegistryEntry[])
    .filter((entry) => entry.isDynamic)
    .map((entry) => entry.key as DynamicSectionKey)
}

/**
 * 모든 고정 섹션 키 목록
 */
export function getFixedSectionKeys(): FixedSectionKey[] {
  return (Object.values(SECTION_REGISTRY) as SectionRegistryEntry[])
    .filter((entry) => !entry.isDynamic)
    .map((entry) => entry.key as FixedSectionKey)
}
