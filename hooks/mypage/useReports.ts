'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { ReportCardData } from '@/types/report'

// ============================================================================
// Types
// ============================================================================

export interface UseReportsOptions {
  /** 인증 상태 (의존성 주입) */
  isAuthenticated: boolean
  /** 자동 조회 여부 (default: true) */
  autoFetch?: boolean
}

export interface UseReportsReturn {
  /** 로딩 중 */
  isLoading: boolean
  /** 보고서 목록 */
  reports: ReportCardData[]
  /** 에러 */
  error: string | null
  /** 재조회 */
  refetch: () => Promise<void>
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 마이페이지 보고서 조회 훅
 *
 * @example
 * ```tsx
 * const { isLoading, reports, refetch } = useReports({
 *   isAuthenticated: true
 * })
 *
 * return <ReportList reports={reports} isLoading={isLoading} />
 * ```
 */
export function useReports(options: UseReportsOptions): UseReportsReturn {
  const { isAuthenticated, autoFetch = true } = options

  const [isLoading, setIsLoading] = useState(false)
  const [reports, setReports] = useState<ReportCardData[]>([])
  const [error, setError] = useState<string | null>(null)

  // Strict Mode 대응
  const isFetchingRef = useRef(false)

  const fetchReports = useCallback(async () => {
    if (isFetchingRef.current || !isAuthenticated) return
    isFetchingRef.current = true

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/mypage/reports')

      if (!response.ok) {
        throw new Error('보고서 조회 실패')
      }

      const data = await response.json()

      if (data.success) {
        setReports(data.reports)
      } else {
        throw new Error(data.error || '보고서 조회 실패')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '보고서 조회 중 오류')
      setReports([])
    } finally {
      setIsLoading(false)
      isFetchingRef.current = false
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (autoFetch && isAuthenticated) {
      fetchReports()
    }
  }, [autoFetch, isAuthenticated, fetchReports])

  return {
    isLoading,
    reports,
    error,
    refetch: fetchReports,
  }
}
