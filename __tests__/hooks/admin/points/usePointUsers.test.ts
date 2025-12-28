/**
 * usePointUsers Hook Tests
 *
 * 포인트 사용자 목록 및 통계 조회 훅 테스트
 */

import { renderHook, act, waitFor } from '@testing-library/react'
import { usePointUsers } from '@/hooks/admin/points/usePointUsers'
import type { AdminPointUser, AdminPointStats } from '@/types/admin'

// Mock fetch
const mockFetch = jest.fn()
global.fetch = mockFetch

// =============================================================================
// Test Data
// =============================================================================

const mockUsers: AdminPointUser[] = [
  {
    id: 'user-1',
    name: '김철수',
    email: 'kim@test.com',
    phone: '010-1234-5678',
    point_balance: 5000,
    total_earned: 10000,
    total_used: 5000,
  },
  {
    id: 'user-2',
    name: '이영희',
    email: 'lee@test.com',
    phone: '010-2345-6789',
    point_balance: 3000,
    total_earned: 8000,
    total_used: 5000,
  },
]

const mockStats: AdminPointStats = {
  total_points_issued: 18000,
  total_points_used: 10000,
  total_points_balance: 8000,
  users_with_points: 2,
}

// =============================================================================
// Tests
// =============================================================================

describe('usePointUsers', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('초기 상태', () => {
    it('초기 로딩 상태가 true여야 함', () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true, data: { users: [], stats: null } }),
      })

      const { result } = renderHook(() => usePointUsers())

      expect(result.current.isLoading).toBe(true)
      expect(result.current.users).toEqual([])
      expect(result.current.stats).toBeNull()
    })
  })

  describe('fetchUsers', () => {
    it('사용자 목록과 통계를 성공적으로 조회해야 함', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          users: mockUsers,
          stats: mockStats,
        }),
      })

      const { result } = renderHook(() => usePointUsers())

      await act(async () => {
        await result.current.fetchUsers()
      })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.users).toHaveLength(2)
      expect(result.current.stats).toEqual(mockStats)
      expect(result.current.error).toBeNull()
    })

    it('API 오류 시 에러 상태를 설정해야 함', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: '서버 오류' }),
      })

      const { result } = renderHook(() => usePointUsers())

      await act(async () => {
        await result.current.fetchUsers()
      })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.error).toBeTruthy()
      expect(result.current.users).toEqual([])
    })

    it('네트워크 오류 시 에러 상태를 설정해야 함', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'))

      const { result } = renderHook(() => usePointUsers())

      await act(async () => {
        await result.current.fetchUsers()
      })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.error).toBe('Network error')
    })
  })

  describe('통계 검증', () => {
    it('통계 데이터가 올바르게 반환되어야 함', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          users: mockUsers,
          stats: mockStats,
        }),
      })

      const { result } = renderHook(() => usePointUsers())

      await act(async () => {
        await result.current.fetchUsers()
      })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.stats?.total_points_issued).toBe(18000)
      expect(result.current.stats?.total_points_used).toBe(10000)
      expect(result.current.stats?.total_points_balance).toBe(8000)
      expect(result.current.stats?.users_with_points).toBe(2)
    })
  })
})
