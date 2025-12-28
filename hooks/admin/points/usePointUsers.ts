'use client'

/**
 * usePointUsers Hook
 *
 * 포인트 사용자 목록 및 통계 조회
 */

import { useState, useCallback } from 'react'
import type { AdminPointUser, AdminPointStats } from '@/types/admin'

// =============================================================================
// Types
// =============================================================================

export interface UsePointUsersReturn {
  /** 사용자 목록 */
  users: AdminPointUser[]
  /** 포인트 통계 */
  stats: AdminPointStats | null
  /** 로딩 상태 */
  isLoading: boolean
  /** 에러 메시지 */
  error: string | null
  /** 사용자 목록 조회 */
  fetchUsers: () => Promise<void>
}

// =============================================================================
// Hook Implementation
// =============================================================================

/**
 * 포인트 사용자 목록 및 통계 조회 훅
 *
 * @example
 * ```tsx
 * const { users, stats, isLoading, fetchUsers } = usePointUsers()
 * ```
 */
export function usePointUsers(): UsePointUsersReturn {
  const [users, setUsers] = useState<AdminPointUser[]>([])
  const [stats, setStats] = useState<AdminPointStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUsers = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch('/api/admin/points/users')
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch users')
      }

      setUsers(data.users)
      setStats(data.stats)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load users'
      setError(errorMessage)
      console.error('Error fetching users:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    users,
    stats,
    isLoading,
    error,
    fetchUsers,
  }
}
