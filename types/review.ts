// 리뷰 관련 타입 정의

// ============ 공통 타입 ============

/**
 * 체크리스트 규칙 검사 결과
 * verificationService.ts의 RuleCheckResult와 호환
 */
export interface TierRuleResult {
  rule_id: string
  rule_name: string
  passed: boolean
  // 아래 필드들은 optional로 두어 두 타입 모두 호환
  score?: number
  reason?: string
  target?: 'title' | 'content' | 'both'
  condition?: 'any_required' | 'all_required'
  min_count?: number
  keyword_frequencies?: Array<{ keyword: string; count: number }>
  message?: string
}

/**
 * 등급 계산 상세 정보
 * 블로그 리뷰 자동 평가 결과
 */
export interface TierCalculation {
  score: number | null
  checklist_passed: boolean
  rule_results: TierRuleResult[]
}

// ============ 내부 리뷰 (reviews 테이블) ============

export interface Review {
  id: string
  user_id: string
  report_id: string
  rating: number // 1-5
  comment: string | null // DB allows NULL
  is_public: boolean
  created_at: string
  updated_at?: string // Optional for compatibility with admin views
}

export interface ReviewWithUser extends Review {
  user_name: string
  user_avatar?: string | null
}

// ============ 외부 리뷰 (external_reviews 테이블) ============

/**
 * 외부 리뷰 기본 타입 (DB 스키마 기준)
 * Single Source of Truth
 */
export interface ExternalReview {
  id: string
  user_id: string
  report_id: string
  blog_url: string
  title_extracted?: string | null
  content_extracted?: string | null
  keyword_matched: string[] // DB: TEXT[] with default ARRAY[]::TEXT[]
  status: 'pending' | 'pending_verification' | 'verified' | 'manual_review' | 'approved' | 'rejected'
  payback_amount?: number | null
  payback_status?: 'pending' | 'paid' | null
  verified_at?: string | null
  admin_comment?: string | null
  auto_tier_id?: string | null // 자동 계산된 등급 ID (tier_a, tier_b, tier_c)
  auto_tier_score?: number | null // 자동 계산된 점수 (0-100)
  tier_calculation?: TierCalculation | null // 등급 계산 상세 정보
  created_at: string
  retry_count?: number // 자동 검증 재시도 횟수
  last_retry_at?: string | null // 마지막 자동 검증 시도 시각
}

/**
 * 외부 리뷰 목록 아이템 (API 응답용)
 * profiles 테이블과 조인된 데이터 포함
 */
export interface ExternalReviewListItem extends ExternalReview {
  user_name: string
  user_email: string
  title: string // title_extracted의 alias
  content_preview: string // content_extracted의 일부
}

/**
 * 외부 리뷰 검증 데이터 포함
 * FastAPI crawl API 응답 데이터 포함
 */
export interface ExternalReviewWithVerification extends ExternalReview {
  verification_data?: {
    platform: 'naver' | 'tistory' | 'brunch' | 'velog' | 'medium' | 'unknown'
    title: string
    content_preview: string
    keywords_matched: string[]
    score: number
    crawl_method: string
  }
}
