'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { toast } from 'sonner'

// ============================================================================
// Types
// ============================================================================

export interface SuspiciousActivity {
  id: string
  user_id: string
  activity_type: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  metadata: Record<string, unknown> | null
  status: 'pending' | 'reviewed' | 'confirmed' | 'resolved'
  reviewed_by: string | null
  reviewed_at: string | null
  action_taken: string | null
  created_at: string
  user?: { id: string; name: string | null; email: string | null; phone: string | null }
  reviewer?: { id: string; name: string | null; email: string | null }
}

export interface SuspiciousStats {
  total: number
  pending: number
  critical: number
  high: number
}

export interface UseSuspiciousActivitiesOptions {
  /** 자동 조회 여부 (default: true) */
  autoFetch?: boolean
  /** 페이지당 항목 수 (default: 20) */
  pageSize?: number
}

export interface UseSuspiciousActivitiesReturn {
  /** 의심 활동 목록 */
  activities: SuspiciousActivity[]
  /** 통계 */
  stats: SuspiciousStats | null
  /** 현재 페이지 */
  page: number
  /** 전체 페이지 수 */
  totalPages: number
  /** 상태 필터 */
  statusFilter: string
  /** 심각도 필터 */
  severityFilter: string
  /** 로딩 중 */
  isLoading: boolean
  /** 에러 */
  error: string | null
  /** 페이지 변경 */
  setPage: (page: number) => void
  /** 상태 필터 변경 */
  setStatusFilter: (filter: string) => void
  /** 심각도 필터 변경 */
  setSeverityFilter: (filter: string) => void
  /** 재조회 */
  refetch: () => Promise<void>
  /** 상태 업데이트 */
  updateStatus: (id: string, status: string, action?: string) => Promise<boolean>
}

const INITIAL_STATS: SuspiciousStats = {
  total: 0,
  pending: 0,
  critical: 0,
  high: 0,
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 의심 활동 관리 훅
 *
 * @example
 * ```tsx
 * const {
 *   activities,
 *   stats,
 *   statusFilter,
 *   setStatusFilter,
 *   severityFilter,
 *   setSeverityFilter,
 *   updateStatus,
 * } = useSuspiciousActivities()
 * ```
 */
export function useSuspiciousActivities(
  options: UseSuspiciousActivitiesOptions = {}
): UseSuspiciousActivitiesReturn {
  const { autoFetch = true, pageSize = 20 } = options

  const [activities, setActivities] = useState<SuspiciousActivity[]>([])
  const [stats, setStats] = useState<SuspiciousStats | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState('all')
  const [severityFilter, setSeverityFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Strict Mode 대응
  const isFetchingRef = useRef(false)

  const fetchActivities = useCallback(async (
    currentPage: number = page,
    currentStatus: string = statusFilter,
    currentSeverity: string = severityFilter
  ) => {
    if (isFetchingRef.current) return
    isFetchingRef.current = true

    setIsLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: pageSize.toString(),
      })
      if (currentStatus !== 'all') {
        params.append('status', currentStatus)
      }
      if (currentSeverity !== 'all') {
        params.append('severity', currentSeverity)
      }

      const response = await fetch(`/api/admin/security/suspicious?${params}`)
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch suspicious activities')
      }

      setActivities(data.suspicious_activities)
      setStats(data.stats)
      setTotalPages(data.pagination.total_pages)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load suspicious activities'
      setError(errorMessage)
      console.error('Error fetching suspicious activities:', err)
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
      isFetchingRef.current = false
    }
  }, [page, statusFilter, severityFilter, pageSize])

  // 페이지/필터 변경 시 재조회 (초기 로드 포함)
  useEffect(() => {
    if (!autoFetch) return
    fetchActivities(page, statusFilter, severityFilter)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, statusFilter, severityFilter, autoFetch, pageSize])

  // 상태 필터 변경 시 페이지 리셋
  const handleSetStatusFilter = useCallback((newFilter: string) => {
    setStatusFilter(newFilter)
    setPage(1)
  }, [])

  // 심각도 필터 변경 시 페이지 리셋
  const handleSetSeverityFilter = useCallback((newFilter: string) => {
    setSeverityFilter(newFilter)
    setPage(1)
  }, [])

  // 상태 업데이트
  const updateStatus = useCallback(async (
    id: string,
    status: string,
    action?: string
  ): Promise<boolean> => {
    // 이전 상태 저장 (rollback을 위해)
    const previousActivities = activities
    const previousStats = stats
    const activity = activities.find((a) => a.id === id)

    try {
      // 낙관적 업데이트
      setActivities(activities.map((a) =>
        a.id === id
          ? { ...a, status: status as SuspiciousActivity['status'], action_taken: action || null }
          : a
      ))

      // 통계 업데이트 (pending 상태가 변경된 경우)
      if (stats && activity?.status === 'pending' && status !== 'pending') {
        setStats({
          ...stats,
          pending: stats.pending - 1,
        })
      }

      const response = await fetch('/api/admin/security/suspicious', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          status,
          action_taken: action,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to update status')
      }

      toast.success('상태가 업데이트되었습니다')
      return true
    } catch (err) {
      // Rollback on error
      setActivities(previousActivities)
      setStats(previousStats)

      const errorMessage = err instanceof Error ? err.message : '상태 업데이트에 실패했습니다'
      toast.error(errorMessage)
      return false
    }
  }, [activities, stats])

  return {
    activities,
    stats,
    page,
    totalPages,
    statusFilter,
    severityFilter,
    isLoading,
    error,
    setPage,
    setStatusFilter: handleSetStatusFilter,
    setSeverityFilter: handleSetSeverityFilter,
    refetch: () => fetchActivities(page, statusFilter, severityFilter),
    updateStatus,
  }
}