import { Database } from './database'

// DB Row 타입
export type BlogPostRow = Database['public']['Tables']['blog_posts']['Row']
export type BlogCategoryRow = Database['public']['Tables']['blog_categories']['Row']

// 소스 타입 (AI 생성 / 수동 작성)
export type BlogSource = 'manual' | 'ai'

// 콘텐츠 타입 (에이전트 학습용)
export type BlogContentType = 'A' | 'B' | 'D' | 'E' | 'H' | 'I' | 'J' | 'K' | 'L'

// AI 메타데이터
export interface BlogAIMetadata {
  model?: string
  prompt_version?: string
  topic?: string
  generated_at?: string
  content_type?: string
}

// 블로그 포스트 (카테고리 조인 + AI 컬럼 + 메타 컬럼)
export interface BlogPost extends BlogPostRow {
  category?: BlogCategoryRow | null
  // AI 관련 필드 (DB 타입 생성 전까지 수동 추가)
  source?: BlogSource
  seo_score?: number | null
  ai_metadata?: BlogAIMetadata | null
  // SEO 관련 필드
  seo_keywords?: string | string[] | null
  // 콘텐츠 메타 (에이전트 학습용)
  content_type?: BlogContentType | null
  target_entity?: string | null
  source_trend_score?: number | null
  source_saju_relevance?: number | null
  day_of_week?: number | null
  // 조인된 metrics
  metrics?: BlogMetrics | null
}

// 블로그 카테고리
export interface BlogCategory extends BlogCategoryRow {
  post_count?: number
}

// 블로그 목록 응답
export interface BlogListResponse {
  posts: BlogPost[]
  total: number
  page: number
  limit: number
  has_more: boolean
}

// 블로그 필터
export interface BlogFilter {
  category_id?: string
  search?: string
  page?: number
  limit?: number
  is_published?: boolean
  source?: BlogSource | 'all'
  min_seo_score?: number
}

// 블로그 생성/수정 입력
export interface BlogPostInput {
  title: string
  slug?: string
  content: string
  excerpt?: string
  category_id?: string
  seo_title?: string
  seo_description?: string
  og_image_url?: string
  is_published?: boolean
  // AI 관련 필드
  source?: BlogSource
  seo_score?: number
  ai_metadata?: BlogAIMetadata
}

// 블로그 상태
export type BlogStatus = 'draft' | 'published'

// SEO 메타데이터
export interface BlogSEO {
  title: string
  description: string
  og_image?: string
  keywords?: string[]
  canonical_url?: string
}

// 블로그 통계 (기본)
export interface BlogStats {
  total_posts: number
  published_posts: number
  draft_posts: number
  total_categories: number
}

// 대시보드 통계 (확장)
export interface BlogDashboardStats {
  total_posts: number
  published_posts: number
  draft_posts: number
  ai_posts: number
  manual_posts: number
  avg_seo_score: number | null
  posts_by_category: { category_id: string; category_name: string; count: number }[]
  posts_by_day: { date: string; ai_count: number; manual_count: number }[]
  recent_ai_drafts: BlogPost[]
}

// 자동화 설정
export interface BlogAutomationSettings {
  auto_publish_enabled: boolean
  min_seo_score_for_auto_publish: number
  notify_on_new_ai_post: boolean
  default_category_id: string | null
}

// 일괄 작업
export type BlogBulkActionType = 'publish' | 'unpublish' | 'delete'

export interface BlogBulkActionRequest {
  action: BlogBulkActionType
  post_ids: string[]
}

export interface BlogBulkActionResponse {
  success: boolean
  affected: number
  failed_ids?: string[]
}

// ============================================
// 블로그 성과 지표 (에이전트 학습용)
// ============================================

// 행동 지표 (DB 저장)
export interface BlogMetrics {
  id: string
  post_id: string
  view_count: number
  time_on_page_total: number  // 총 체류 시간 (초)
  scroll_depth_sum: number    // 스크롤 깊이 합계 (%)
  scroll_depth_samples: number
  cta_click_count: number
  bounce_count: number
  read_complete_count: number // scroll_depth >= 80%
  created_at: string
  updated_at: string
}

// 파생 지표 (계산)
export interface BlogMetricsComputed extends BlogMetrics {
  time_on_page_avg: number    // 평균 체류 시간 (초)
  scroll_depth_avg: number    // 평균 스크롤 깊이 (%)
  bounce_rate: number         // 이탈률
  read_completion_rate: number // 읽기 완료율
  cta_conversion_rate: number  // CTA 전환율
}

// 성과 지표 업데이트 입력
export interface BlogMetricsUpdateInput {
  post_id: string
  // 증분 업데이트 (기존 값에 더함)
  view_increment?: number
  time_on_page_add?: number
  scroll_depth_add?: number   // 스크롤 깊이 값 추가
  cta_click_increment?: number
  bounce_increment?: number
  read_complete_increment?: number
}

// 성과 지표 이벤트 (클라이언트 → 서버)
export interface BlogMetricsEvent {
  post_id: string
  event_type: 'view' | 'scroll' | 'cta_click' | 'exit'
  payload: {
    scroll_depth?: number      // 0-100
    time_on_page?: number      // 초
    is_bounce?: boolean        // 단일 페이지만 보고 떠남
    cta_type?: string          // CTA 버튼 종류
  }
}

// 성과 분석 리포트 (에이전트용)
export interface BlogPerformanceReport {
  period: {
    start: string
    end: string
  }
  summary: {
    total_views: number
    avg_time_on_page: number
    avg_scroll_depth: number
    avg_bounce_rate: number
    avg_cta_conversion: number
    total_cta_clicks: number
  }
  by_content_type: {
    content_type: BlogContentType
    post_count: number
    total_views: number
    avg_scroll_depth: number
    avg_cta_conversion: number
  }[]
  by_day_of_week: {
    day: number  // 0-6
    post_count: number
    avg_views: number
    avg_scroll_depth: number
  }[]
  top_performers: BlogPost[]
  insights: string[]  // 에이전트가 도출한 인사이트
}
