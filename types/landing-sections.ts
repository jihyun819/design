/**
 * 랜딩 페이지 풀 CMS - 섹션 타입 정의
 * DB 테이블: landing_sections
 * @see supabase/migrations/20251215120000_create_landing_sections.sql
 */

// =============================================================================
// Base Types
// =============================================================================

/**
 * DB에서 가져온 landing_sections 테이블 row
 */
export interface LandingSectionRow {
  id: string
  section_key: string
  section_title: string
  section_type: string
  section_description: string | null
  content: Record<string, unknown> // JSONB
  display_order: number
  is_active: boolean
  is_editable: boolean
  category_id: string | null // 연결된 상품 ID (NULL이면 기본 템플릿)
  created_at: string
  updated_at: string
}

/**
 * 섹션 타입 분류
 */
export type SectionType =
  | 'hero'
  | 'content'
  | 'differentiators'
  | 'steps'
  | 'team'
  | 'testimonials'
  | 'faq'

// =============================================================================
// Content Type Definitions (JSONB structure for each section_type)
// =============================================================================

/**
 * Hero Section Content
 * section_key: 'hero'
 */
export interface HeroContent {
  headline: string
  subheadline: string
  cta_text: string
  images: Array<{
    url: string
    alt: string
    order: number
  }>
}

/**
 * Content Section (Empathy, Problem1, Problem2, ReportPreview)
 * section_key: 'empathy', 'problem1', 'problem2', 'report_preview'
 */
export interface ContentSection {
  title: string
  subtitle?: string
  quotes?: Array<{
    text: string
    emphasis?: boolean
  }>
  points?: Array<{
    title: string
    description: string
    isWrong?: boolean
  }>
  theme_examples?: Array<{
    palace: string
    palaceKorean: string
    theme: string
  }>
}

/**
 * Differentiators Section Content
 * section_key: 'differentiators'
 */
export interface DifferentiatorsContent {
  title: string
  subtitle: string
  items: Array<{
    id: string
    number: number
    title: string
    subtitle: string
    description: string
    points: string[]
  }>
}

/**
 * Steps Section Content (Report Structure)
 * section_key: 'report_structure'
 */
export interface StepsContent {
  title: string
  subtitle: string
  steps: Array<{
    number: number
    icon: string
    title: string
    description: string
    highlight?: string
  }>
}

/**
 * Team Section Content
 * section_key: 'team_story'
 */
export interface TeamContent {
  title: string
  subtitle: string
  team_members: Array<{
    role: string
    title: string
    description: string
  }>
}

/**
 * Testimonials Section Content
 * section_key: 'testimonials'
 */
export interface TestimonialsContent {
  title: string
  subtitle: string
  items: Array<{
    id: string
    highlight: string
    quote: string
    author: string
    rating?: number
  }>
}

/**
 * FAQ Section Content
 * section_key: 'faq'
 */
export interface FAQContent {
  title: string
  subtitle: string
  items: Array<{
    id: string
    question: string
    answer: string
    order: number
  }>
}

// =============================================================================
// Typed Section Interfaces
// =============================================================================

/**
 * 타입별 섹션 인터페이스
 */
export interface HeroSection extends Omit<LandingSectionRow, 'content'> {
  section_type: 'hero'
  content: HeroContent
}

export interface EmpathySection extends Omit<LandingSectionRow, 'content'> {
  section_type: 'content'
  section_key: 'empathy'
  content: ContentSection
}

export interface Problem1Section extends Omit<LandingSectionRow, 'content'> {
  section_type: 'content'
  section_key: 'problem1'
  content: ContentSection
}

export interface Problem2Section extends Omit<LandingSectionRow, 'content'> {
  section_type: 'content'
  section_key: 'problem2'
  content: ContentSection
}

export interface DifferentiatorsSection extends Omit<LandingSectionRow, 'content'> {
  section_type: 'differentiators'
  content: DifferentiatorsContent
}

export interface ReportPreviewSection extends Omit<LandingSectionRow, 'content'> {
  section_type: 'content'
  section_key: 'report_preview'
  content: ContentSection
}

export interface ReportStructureSection extends Omit<LandingSectionRow, 'content'> {
  section_type: 'steps'
  content: StepsContent
}

export interface TeamStorySection extends Omit<LandingSectionRow, 'content'> {
  section_type: 'team'
  content: TeamContent
}

export interface TestimonialsSection extends Omit<LandingSectionRow, 'content'> {
  section_type: 'testimonials'
  content: TestimonialsContent
}

export interface FAQSection extends Omit<LandingSectionRow, 'content'> {
  section_type: 'faq'
  content: FAQContent
}

/**
 * 모든 섹션 타입의 유니온
 */
export type LandingSection =
  | HeroSection
  | EmpathySection
  | Problem1Section
  | Problem2Section
  | DifferentiatorsSection
  | ReportPreviewSection
  | ReportStructureSection
  | TeamStorySection
  | TestimonialsSection
  | FAQSection

// =============================================================================
// Helper Types for Forms
// =============================================================================

/**
 * 섹션 업데이트 페이로드
 */
export interface UpdateSectionPayload {
  section_key: string
  content: Record<string, unknown>
}

/**
 * 섹션 폼 데이터 (관리자 UI용)
 */
export type SectionFormData<T extends LandingSection> = {
  section_key: T['section_key']
  content: T['content']
}

// =============================================================================
// Section Registry Metadata
// =============================================================================

/**
 * 섹션 레지스트리 메타데이터
 */
export interface SectionMetadata {
  section_key: string
  section_title: string
  section_type: SectionType
  section_description: string
  is_editable: boolean
  display_order: number
  icon?: string // UI용 아이콘
  category?: 'hero' | 'content' | 'social_proof' | 'conversion' // 관리자 UI 그룹핑용
}

/**
 * 섹션 레지스트리 (메타데이터 + 폼 컴포넌트)
 */
export interface SectionRegistryItem extends SectionMetadata {
  FormComponent?: React.ComponentType<{
    sectionKey: string
    initialContent: Record<string, unknown>
  }>
  PreviewComponent?: React.ComponentType<{
    content: Record<string, unknown>
  }>
}