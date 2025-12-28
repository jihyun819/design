/**
 * 랜딩 페이지 섹션 레지스트리
 * 모든 섹션의 메타데이터를 중앙 관리
 * @see types/landing-sections.ts
 */

import type { SectionMetadata } from '@/types/landing-sections'

/**
 * 섹션 레지스트리 정의
 * 각 섹션의 메타데이터를 정의합니다.
 */
export const SECTION_REGISTRY: Record<string, SectionMetadata> = {
  hero: {
    section_key: 'hero',
    section_title: '히어로 섹션',
    section_type: 'hero',
    section_description: '메인 히어로 영역 - 제목, 부제목, CTA 버튼, 이미지',
    is_editable: true,
    display_order: 1,
    icon: '🎯',
    category: 'hero',
  },
  empathy: {
    section_key: 'empathy',
    section_title: '공감 섹션',
    section_type: 'content',
    section_description: '운세를 보는 진짜 이유 - 공감 메시지',
    is_editable: true,
    display_order: 2,
    icon: '💭',
    category: 'content',
  },
  problem1: {
    section_key: 'problem1',
    section_title: '문제 제기 1 - 단식판단',
    section_type: 'content',
    section_description: '단식판단의 함정을 설명',
    is_editable: true,
    display_order: 3,
    icon: '⚠️',
    category: 'content',
  },
  problem2: {
    section_key: 'problem2',
    section_title: '문제 제기 2 - AI 운세 한계',
    section_type: 'content',
    section_description: 'AI 운세의 구조적 한계 설명',
    is_editable: true,
    display_order: 4,
    icon: '🤖',
    category: 'content',
  },
  differentiators: {
    section_key: 'differentiators',
    section_title: '차별점 섹션',
    section_type: 'differentiators',
    section_description: '럭키베리만의 6가지 차별점',
    is_editable: true,
    display_order: 5,
    icon: '⭐',
    category: 'content',
  },
  report_preview: {
    section_key: 'report_preview',
    section_title: '리포트 미리보기',
    section_type: 'content',
    section_description: '유년명궁별 테마 예시',
    is_editable: true,
    display_order: 6,
    icon: '📄',
    category: 'content',
  },
  report_structure: {
    section_key: 'report_structure',
    section_title: '리포트 구성',
    section_type: 'steps',
    section_description: '4단계 리포트 구성 안내',
    is_editable: true,
    display_order: 7,
    icon: '📊',
    category: 'content',
  },
  team_story: {
    section_key: 'team_story',
    section_title: '팀 스토리',
    section_type: 'team',
    section_description: '팀 소개 및 한계 인정',
    is_editable: true,
    display_order: 8,
    icon: '👥',
    category: 'content',
  },
  testimonials: {
    section_key: 'testimonials',
    section_title: '사용자 후기',
    section_type: 'testimonials',
    section_description: '실제 사용자 후기 5개',
    is_editable: true,
    display_order: 9,
    icon: '💬',
    category: 'social_proof',
  },
  faq: {
    section_key: 'faq',
    section_title: 'FAQ',
    section_type: 'faq',
    section_description: '자주 묻는 질문 8개',
    is_editable: true,
    display_order: 10,
    icon: '❓',
    category: 'conversion',
  },
}

/**
 * 편집 가능한 섹션 목록 (is_editable = true)
 */
export const EDITABLE_SECTIONS = Object.values(SECTION_REGISTRY).filter(
  (section) => section.is_editable
)

/**
 * 섹션 키 배열 (display_order 순)
 */
export const SECTION_KEYS = Object.values(SECTION_REGISTRY)
  .sort((a, b) => a.display_order - b.display_order)
  .map((section) => section.section_key)

/**
 * 카테고리별 섹션 그룹핑
 */
export const SECTIONS_BY_CATEGORY = {
  hero: Object.values(SECTION_REGISTRY).filter((s) => s.category === 'hero'),
  content: Object.values(SECTION_REGISTRY).filter((s) => s.category === 'content'),
  social_proof: Object.values(SECTION_REGISTRY).filter((s) => s.category === 'social_proof'),
  conversion: Object.values(SECTION_REGISTRY).filter((s) => s.category === 'conversion'),
}

/**
 * 섹션 메타데이터 가져오기
 */
export function getSectionMetadata(sectionKey: string): SectionMetadata | undefined {
  return SECTION_REGISTRY[sectionKey]
}

/**
 * 섹션 타입별 유효성 검증 헬퍼
 */
export function validateSectionContent(
  sectionType: string,
  content: Record<string, unknown>
): boolean {
  // 기본 필수 필드 체크
  switch (sectionType) {
    case 'hero':
      return !!(content.headline && content.subheadline && content.cta_text)
    case 'content':
      return !!content.title
    case 'differentiators':
      return !!(content.title && content.subtitle && Array.isArray(content.items))
    case 'steps':
      return !!(content.title && content.subtitle && Array.isArray(content.steps))
    case 'team':
      return !!(content.title && content.subtitle && Array.isArray(content.team_members))
    case 'testimonials':
      return !!(content.title && content.subtitle && Array.isArray(content.items))
    case 'faq':
      return !!(content.title && content.subtitle && Array.isArray(content.items))
    default:
      return false
  }
}