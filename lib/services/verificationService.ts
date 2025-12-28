/**
 * External Review Verification Service
 *
 * 외부 블로그 리뷰의 자동 검증을 담당하는 서비스
 * FastAPI 크롤링 서비스와 연동하여 블로그 콘텐츠를 추출하고 키워드 매칭을 수행
 *
 * SOLID 원칙 적용:
 * - S (Single Responsibility): 외부 리뷰 검증 로직만 담당
 * - D (Dependency Inversion): FastAPI URL을 환경변수로 주입
 */

// ============ NEW: 체크리스트 기반 검증 타입 ============

export interface KeywordFrequency {
  keyword: string
  count: number
}

export interface RuleCheckResult {
  rule_id: string
  rule_name: string
  target: 'title' | 'content' | 'both'
  condition: 'any_required' | 'all_required'
  min_count: number
  passed: boolean
  keyword_frequencies: KeywordFrequency[]
  message: string
}

export interface ChecklistResult {
  passed: boolean
  rule_results: RuleCheckResult[]
  message: string
}

// ============ SEO 분석 타입 (NEW) ============

export interface SEOCheckItem {
  id: string
  name: string
  passed: boolean
  score: number
  max_score: number
  current_value: string
  target_value: string
  message: string
}

export interface SEOAnalysisResult {
  total_score: number  // 0-90 (본문30 + 소제목25 + 이미지20 + 링크15)
  grade: 'A' | 'B' | 'C'
  checks: SEOCheckItem[]
  passed_count: number
  total_count: number
}

// ============ CrawlResult (확장) ============

export interface CrawlResult {
  success: boolean
  platform: 'naver' | 'tistory' | 'brunch' | 'velog' | 'medium' | 'unknown'
  title: string
  content_preview: string
  keywords_matched: string[]  // DEPRECATED
  score: number  // DEPRECATED
  crawl_method: string
  error_message?: string
  checklist_result?: ChecklistResult  // NEW
  seo_result?: SEOAnalysisResult  // NEW: SEO 분석 결과
  tier_score?: number  // 포인트 등급 점수 (0-100, 키워드+SEO 통합)
}

export interface VerificationResult {
  success: boolean
  status: 'verified' | 'manual_review' | 'pending_verification'
  crawlResult?: CrawlResult
  error?: string
}

const FASTAPI_URL = process.env.FASTAPI_URL || 'http://localhost:8000'
const QUICK_TIMEOUT_MS = 10000 // 10초 타임아웃

/**
 * 빠른 검증 시도 (10초 타임아웃)
 * 제출 시 즉시 호출되어 사용자에게 빠른 피드백 제공
 *
 * @param blogUrl - 검증할 블로그 URL
 * @returns VerificationResult - 검증 결과
 */
export async function attemptQuickVerification(blogUrl: string): Promise<VerificationResult> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), QUICK_TIMEOUT_MS)

  try {
    const response = await fetch(`${FASTAPI_URL}/api/crawl/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url: blogUrl }),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      // FastAPI 에러 응답
      const errorData = await response.json().catch(() => ({}))
      return {
        success: false,
        status: 'pending_verification',
        error: errorData.detail || `FastAPI returned ${response.status}`,
      }
    }

    const crawlResult: CrawlResult = await response.json()

    // 키워드 매칭 결과에 따른 상태 결정
    const status = determineStatusFromCrawlResult(crawlResult)

    return {
      success: true,
      status,
      crawlResult,
    }
  } catch (error) {
    clearTimeout(timeoutId)

    if (error instanceof Error && error.name === 'AbortError') {
      // 타임아웃 - Cron에서 재시도 예정
      return {
        success: false,
        status: 'pending_verification',
        error: 'Verification timed out. Will retry automatically.',
      }
    }

    // 네트워크 또는 기타 에러
    return {
      success: false,
      status: 'pending_verification',
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    }
  }
}

/**
 * 전체 검증 시도 (타임아웃 없음, Cron용)
 * Cron 작업에서 호출되어 pending_verification 상태의 리뷰를 검증
 *
 * @param blogUrl - 검증할 블로그 URL
 * @returns VerificationResult - 검증 결과
 */
export async function attemptFullVerification(blogUrl: string): Promise<VerificationResult> {
  try {
    const response = await fetch(`${FASTAPI_URL}/api/crawl/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url: blogUrl }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return {
        success: false,
        status: 'manual_review', // Cron에서 실패 시 수동 검토로 전환
        error: errorData.detail || `FastAPI returned ${response.status}`,
      }
    }

    const crawlResult: CrawlResult = await response.json()
    const status = determineStatusFromCrawlResult(crawlResult)

    return {
      success: true,
      status,
      crawlResult,
    }
  } catch (error) {
    return {
      success: false,
      status: 'manual_review',
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    }
  }
}

/**
 * 크롤링 결과를 기반으로 리뷰 상태 결정 (체크리스트 기반)
 *
 * 새로운 검증 기준:
 * 1. 크롤링 성공 (crawlResult.success = true)
 * 2. 체크리스트 모두 통과 (checklist_result.passed = true)
 *    - 모든 규칙이 통과해야 함 (all-or-nothing)
 *    - 각 규칙은 키워드 출현 횟수 기준으로 검증
 *
 * @param crawlResult - 크롤링 및 키워드 매칭 결과
 * @returns 'verified' | 'manual_review'
 */
function determineStatusFromCrawlResult(
  crawlResult: CrawlResult
): 'verified' | 'manual_review' {
  // 기본 검증 실패 시 수동 검토
  if (!crawlResult.success) {
    return 'manual_review'
  }

  // 체크리스트 결과 확인 (NEW)
  if (crawlResult.checklist_result) {
    // 모든 체크리스트 통과 시 자동 승인
    if (crawlResult.checklist_result.passed) {
      return 'verified'
    }
    // 하나라도 실패 시 수동 검토
    return 'manual_review'
  }

  // 체크리스트 결과가 없는 경우 (하위 호환성)
  // 기존 점수 기반 로직 사용 (DEPRECATED)
  const matchedKeywordsCount = crawlResult.keywords_matched?.length || 0
  if (matchedKeywordsCount < 2) {
    return 'manual_review'
  }

  if (crawlResult.score >= 70) {
    return 'verified'
  }

  return 'manual_review'
}

/**
 * 검증 상태에 대한 사용자 친화적 메시지 반환
 */
export function getStatusMessage(status: VerificationResult['status']): string {
  switch (status) {
    case 'verified':
      return '블로그 글이 확인되었습니다. 관리자 승인 후 페이백이 지급됩니다.'
    case 'manual_review':
      return '블로그 글 확인에 추가 검토가 필요합니다. 관리자가 확인 후 연락드리겠습니다.'
    case 'pending_verification':
      return '블로그 글을 확인 중입니다. 잠시 후 결과가 업데이트됩니다.'
    default:
      return '처리 중입니다.'
  }
}
