/**
 * Report Service Layer
 *
 * SOLID 원칙 적용:
 * - D (Dependency Inversion): 컴포넌트가 구체적인 구현이 아닌 추상화된 서비스에 의존
 * - S (Single Responsibility): API 호출 로직만 담당
 */

import { adminApi } from '@/lib/api-client'
import type { AdminReportView } from '@/types/admin'

// ============================================
// Types
// ============================================

export interface ServiceResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export interface ReportListResponse {
  reports: AdminReportView[]
}

// ============================================
// Report Service Functions
// ============================================

/**
 * 보고서 목록 조회 (관리자)
 */
export async function getReports(): Promise<ServiceResponse<ReportListResponse>> {
  try {
    const response = await adminApi.get('/api/admin/reports')
    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '보고서 목록을 불러오지 못했습니다.',
      }
    }

    return {
      success: true,
      data: {
        reports: data.reports || [],
      },
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}

/**
 * 보고서 상세 조회 (관리자)
 */
export async function getReport(reportId: string): Promise<ServiceResponse<AdminReportView>> {
  try {
    const response = await adminApi.get(`/api/admin/reports/${reportId}`)
    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '보고서를 불러오지 못했습니다.',
      }
    }

    return {
      success: true,
      data: data.report,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}

/**
 * 보고서 재처리 요청 (관리자)
 */
export async function retryReport(reportId: string): Promise<ServiceResponse<void>> {
  try {
    const response = await adminApi.post(`/api/admin/reports/${reportId}/retry`)
    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '보고서 재처리 요청에 실패했습니다.',
      }
    }

    return {
      success: true,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}
