'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { toast } from 'sonner'

// ============================================================================
// Types
// ============================================================================

export interface BlockedUser {
  id: string
  user_id: string | null
  phone_number: string | null
  block_type: 'permanent' | 'temporary' | 'suspicious'
  block_reason: string
  blocked_by: string | null
  blocked_at: string
  unblock_at: string | null
  notes: string | null
  created_at: string
  user?: { id: string; name: string | null; email: string | null; phone: string | null }
  blocker?: { id: string; name: string | null; email: string | null }
}

export interface BlockedStats {
  total: number
  permanent: number
  temporary: number
  suspicious: number
}

export interface UseBlockedUsersOptions {
  /** 자동 조회 여부 (default: true) */
  autoFetch?: boolean
  /** 페이지당 항목 수 (default: 20) */
  pageSize?: number
}

export interface UseBlockedUsersReturn {
  /** 차단 목록 */
  blockedUsers: BlockedUser[]
  /** 통계 */
  stats: BlockedStats | null
  /** 현재 페이지 */
  page: number
  /** 전체 페이지 수 */
  totalPages: number
  /** 필터 (차단 유형) */
  filter: string
  /** 로딩 중 */
  isLoading: boolean
  /** 에러 */
  error: string | null
  /** 페이지 변경 */
  setPage: (page: number) => void
  /** 필터 변경 */
  setFilter: (filter: string) => void
  /** 재조회 */
  refetch: () => Promise<void>
  /** 차단 추가 */
  addBlock: (data: AddBlockData) => Promise<boolean>
  /** 차단 해제 */
  removeBlock: (id: string) => Promise<boolean>
}

export interface AddBlockData {
  phone_number: string
  block_type: 'permanent' | 'temporary'
  block_reason: string
  notes?: string | null
}

const INITIAL_STATS: BlockedStats = {
  total: 0,
  permanent: 0,
  temporary: 0,
  suspicious: 0,
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 차단 사용자 관리 훅
 *
 * @example
 * ```tsx
 * const {
 *   blockedUsers,
 *   stats,
 *   page,
 *   setPage,
 *   filter,
 *   setFilter,
 *   addBlock,
 *   removeBlock,
 * } = useBlockedUsers()
 * ```
 */
export function useBlockedUsers(options: UseBlockedUsersOptions = {}): UseBlockedUsersReturn {
  const { autoFetch = true, pageSize = 20 } = options

  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([])
  const [stats, setStats] = useState<BlockedStats | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filter, setFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Strict Mode 대응
  const isFetchingRef = useRef(false)

  const fetchBlockedUsers = useCallback(async (
    currentPage: number = page,
    currentFilter: string = filter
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
      if (currentFilter !== 'all') {
        params.append('type', currentFilter)
      }

      const response = await fetch(`/api/admin/security/blocked?${params}`)
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch blocked users')
      }

      setBlockedUsers(data.blocked_users)
      setStats(data.stats)
      setTotalPages(data.pagination.total_pages)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load blocked users'
      setError(errorMessage)
      console.error('Error fetching blocked users:', err)
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
      isFetchingRef.current = false
    }
  }, [page, filter, pageSize])

  // 페이지/필터 변경 시 재조회 (초기 로드 포함)
  useEffect(() => {
    if (!autoFetch) return
    fetchBlockedUsers(page, filter)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filter, autoFetch, pageSize])

  // 필터 변경 시 페이지 리셋
  const handleSetFilter = useCallback((newFilter: string) => {
    setFilter(newFilter)
    setPage(1)
  }, [])

  // 차단 추가
  const addBlock = useCallback(async (data: AddBlockData): Promise<boolean> => {
    try {
      const response = await fetch('/api/admin/security/blocked', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to block')
      }

      toast.success('차단되었습니다')
      await fetchBlockedUsers(1, filter)
      setPage(1)
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '차단에 실패했습니다'
      toast.error(errorMessage)
      return false
    }
  }, [filter, fetchBlockedUsers])

  // 차단 해제
  const removeBlock = useCallback(async (id: string): Promise<boolean> => {
    if (!confirm('정말 차단을 해제하시겠습니까?')) return false

    // 이전 상태 저장 (rollback을 위해)
    const previousUsers = blockedUsers
    const previousStats = stats

    try {
      // 낙관적 업데이트
      const removedUser = blockedUsers.find((u) => u.id === id)
      setBlockedUsers(blockedUsers.filter((u) => u.id !== id))

      if (stats && removedUser) {
        setStats({
          ...stats,
          total: stats.total - 1,
          [removedUser.block_type]: stats[removedUser.block_type] - 1,
        })
      }

      const response = await fetch(`/api/admin/security/blocked?id=${id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to unblock')
      }

      toast.success('차단이 해제되었습니다')
      return true
    } catch (err) {
      // Rollback on error
      setBlockedUsers(previousUsers)
      setStats(previousStats)

      const errorMessage = err instanceof Error ? err.message : '차단 해제에 실패했습니다'
      toast.error(errorMessage)
      return false
    }
  }, [blockedUsers, stats])

  return {
    blockedUsers,
    stats,
    page,
    totalPages,
    filter,
    isLoading,
    error,
    setPage,
    setFilter: handleSetFilter,
    refetch: () => fetchBlockedUsers(page, filter),
    addBlock,
    removeBlock,
  }
}