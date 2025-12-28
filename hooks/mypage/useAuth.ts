'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { ReportCardData } from '@/types/report'

// ============================================================================
// Design Mode (디자인 추출용 - 인증 우회)
// ============================================================================

const IS_DESIGN_MODE = process.env.NEXT_PUBLIC_DESIGN_MODE === 'true'

// 디자인 모드용 목업 보고서 데이터
const MOCK_REPORTS: ReportCardData[] = [
  {
    id: 'mock-1',
    product_type: 'comprehensive_saju',
    status: 'completed',
    created_at: new Date().toISOString(),
    user_name: '홍길동',
    birth_date: '1990-01-15',
    birth_time: '09:30',
    calendar_type: 'solar',
    gender: 'male',
  },
  {
    id: 'mock-2',
    product_type: 'yearly_fortune',
    status: 'completed',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    user_name: '김영희',
    birth_date: '1985-06-20',
    birth_time: '14:00',
    calendar_type: 'solar',
    gender: 'female',
  },
]

// ============================================================================
// Types
// ============================================================================

export interface UseAuthOptions {
  /** 미인증 시 리다이렉트 URL (기본값: null - 리다이렉트 안함) */
  redirectUrl?: string | null
}

export interface UseAuthReturn {
  /** 인증 확인 중 */
  isChecking: boolean
  /** 인증 여부 */
  isAuthenticated: boolean
  /** 보고서 목록 (인증 확인 시 함께 조회) */
  reports: ReportCardData[]
  /** 에러 메시지 */
  error: string | null
  /** 인증 재확인 (보고서도 함께 갱신) */
  recheck: () => Promise<void>
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 마이페이지 인증 상태 관리 훅
 * 인증 확인과 보고서 조회를 한 번의 API 호출로 처리
 *
 * @example
 * ```tsx
 * const { isChecking, isAuthenticated, reports } = useAuth({
 *   redirectUrl: '/?auth=true&redirect=/mypage'
 * })
 *
 * if (isChecking) return <LoadingScreen />
 * if (!isAuthenticated) return <UnauthenticatedScreen />
 * return <ReportList reports={reports} />
 * ```
 */
export function useAuth(options: UseAuthOptions = {}): UseAuthReturn {
  const { redirectUrl = null } = options
  const router = useRouter()

  const [isChecking, setIsChecking] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [reports, setReports] = useState<ReportCardData[]>([])
  const [error, setError] = useState<string | null>(null)

  // Strict Mode 대응
  const isCheckingRef = useRef(false)

  const checkAuth = useCallback(async () => {
    // 디자인 모드: 즉시 인증됨으로 처리 + 목업 데이터 반환
    if (IS_DESIGN_MODE) {
      setIsAuthenticated(true)
      setReports(MOCK_REPORTS)
      setIsChecking(false)
      return
    }

    if (isCheckingRef.current) return
    isCheckingRef.current = true

    setIsChecking(true)
    setError(null)

    try {
      // 기존 로직 유지: /api/mypage/reports의 401 응답으로 인증 확인
      // 인증 확인과 보고서 조회를 한 번에 처리
      const response = await fetch('/api/mypage/reports')

      if (response.status === 401) {
        setIsAuthenticated(false)
        setReports([])
        if (redirectUrl) {
          router.push(redirectUrl)
        }
        return
      }

      if (!response.ok) {
        throw new Error('인증 확인 실패')
      }

      const data = await response.json()

      if (data.success) {
        setReports(data.reports)
        setIsAuthenticated(true)
      } else {
        throw new Error(data.error || '보고서 조회 실패')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '인증 확인 중 오류')
      setIsAuthenticated(false)
      setReports([])
    } finally {
      setIsChecking(false)
      isCheckingRef.current = false
    }
  }, [redirectUrl, router])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  return {
    isChecking,
    isAuthenticated,
    reports,
    error,
    recheck: checkAuth,
  }
}
