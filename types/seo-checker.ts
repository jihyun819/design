/**
 * SEO Checker Types
 *
 * 블로그 에디터에서 실시간 SEO 최적화 점수를 체크하기 위한 타입 정의
 * ChecklistResultDisplay 패턴을 참고하여 설계
 *
 * @see frontend/components/ChecklistResultDisplay.tsx
 */

// ============ 기본 타입 ============

/** SEO 체크 항목 ID */
export type SEOCheckId =
  | 'seo_title_length' // SEO 제목 길이
  | 'seo_description_length' // SEO 설명 길이
  | 'content_length' // 본문 길이
  | 'heading_structure' // 헤딩 구조
  | 'list_or_table' // 리스트/표 포함
  | 'external_links' // 외부 링크
  | 'internal_links' // 내부 링크
  | 'og_image' // OG 이미지
  | 'keyword_in_title' // 키워드 사용
  | 'excerpt_exists' // 요약 작성

/** 체크 항목 카테고리 */
export type SEOCheckCategory =
  | 'meta' // 메타 정보 (제목, 설명, 이미지)
  | 'content' // 콘텐츠 구조 (본문, 헤딩, 리스트)
  | 'links' // 링크 (내부, 외부)

/** 체크 결과 상태 */
export type SEOCheckStatus = 'pass' | 'fail' | 'warning'

/** SEO 점수 등급 */
export type SEOGrade = 'A' | 'B' | 'C' | 'D' | 'F'

// ============ 체크 결과 인터페이스 ============

/** 단일 SEO 체크 항목 결과 */
export interface SEOCheckResult {
  id: SEOCheckId
  name: string // 체크 항목 이름 (UI 표시용)
  category: SEOCheckCategory
  status: SEOCheckStatus
  message: string // 상태 설명 메시지
  currentValue: string | number // 현재 값 (예: "45자", 3개)
  targetValue: string // 목표 값 (예: "50-60자", "1개 이상")
  weight: number // 점수 가중치 (1-15)
}

/** 전체 SEO 체크 결과 */
export interface SEOChecklistResult {
  score: number // 전체 점수 (0-100)
  passedCount: number // 통과 항목 수
  totalCount: number // 전체 항목 수
  results: SEOCheckResult[] // 개별 체크 결과
  grade: SEOGrade // 등급 (A/B/C/D/F)
}

// ============ 입력 데이터 타입 ============

/** SEO 체커에 전달할 블로그 데이터 */
export interface BlogSEOInput {
  title: string
  seoTitle: string
  seoDescription: string
  content: string // 마크다운 콘텐츠
  excerpt: string
  ogImageUrl: string
  keywords: string[] // SEO 키워드
}

// ============ 체크 규칙 설정 ============

/** SEO 체크 규칙 설정 */
export interface SEOCheckRule {
  id: SEOCheckId
  name: string
  category: SEOCheckCategory
  weight: number
  validate: (input: BlogSEOInput) => SEOCheckResult
}

/** 카테고리별 체크 규칙 그룹 */
export interface SEOCheckRuleGroup {
  category: SEOCheckCategory
  categoryName: string
  results: SEOCheckResult[]
}
