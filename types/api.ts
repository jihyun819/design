/**
 * Backend API 호출 타입 정의
 *
 * Clean Architecture Option B: 동기 API
 */

// =============================================================================
// Backend Reports API
// =============================================================================

/**
 * 보고서 동기 생성 요청 (POST /api/v1/reports/generate)
 */
export interface GenerateReportRequest {
  order_id: string
  user_info: {
    name: string
    phone: string
    birth_date: string // YYYY-MM-DD
    birth_time: string // HH:MM
    is_lunar: boolean
    gender: 'male' | 'female'
  }
  product_type?: 'basic' | 'yearly' | 'premium' | 'wealth' | 'career' | 'love' | 'health'
}

/**
 * 섹션 콘텐츠
 */
export interface SectionContent {
  macro: string // 한줄 요약
  meso: string // 3줄 핵심
  micro: string // 상세 내용
}

/**
 * 보고서 섹션
 */
export interface ReportSection {
  section_type: string
  title: string
  content: SectionContent
  order_index: number
}

/**
 * 사주 주(pillar)
 */
export interface SajuPillar {
  gan: string // 천간
  ji: string // 지지
}

/**
 * 사주 데이터
 */
export interface SajuData {
  year_pillar: SajuPillar
  month_pillar: SajuPillar
  day_pillar: SajuPillar
  hour_pillar: SajuPillar
}

/**
 * 보고서 동기 생성 응답
 */
export interface GenerateReportResponse {
  success: boolean
  report_id?: string
  sections?: ReportSection[]
  saju_data?: SajuData
  l1_result?: {
    saju?: SajuData
    daeun?: Array<{
      ganji: string
      start_age: number
      end_age: number
      is_favorable?: boolean
      summary?: string
    }>
    daeun_start_age?: number
    daeun_direction?: string
  }
  message?: string
  error?: string
}

/**
 * Backend API 에러 응답
 */
export interface ApiErrorResponse {
  detail: string
  success?: boolean
  error?: string
}

// =============================================================================
// Backend API Client Configuration
// =============================================================================

/**
 * Backend API 기본 URL
 */
export const BACKEND_API_URL = process.env.FASTAPI_URL || process.env.NEXT_PUBLIC_FASTAPI_URL || 'http://localhost:8000'

/**
 * Backend API 타임아웃 (ms)
 * 보고서 생성은 최대 5분 소요 가능
 */
export const BACKEND_API_TIMEOUT = 300000 // 5 minutes
