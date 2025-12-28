/**
 * usePointGrant Hook Tests
 *
 * 포인트 지급/회수 다이얼로그 훅 테스트
 */

import { renderHook, act, waitFor } from '@testing-library/react'
import { usePointGrant } from '@/hooks/admin/points/usePointGrant'
import type { AdminPointUser } from '@/types/admin'

// Mock fetch and alert
const mockFetch = jest.fn()
global.fetch = mockFetch
global.alert = jest.fn()

// =============================================================================
// Test Data
// =============================================================================

const mockUser: AdminPointUser = {
  id: 'user-1',
  name: '김철수',
  email: 'kim@test.com',
  phone: '010-1234-5678',
  point_balance: 5000,
  total_earned: 10000,
  total_used: 5000,
}

// =============================================================================
// Tests
// =============================================================================

describe('usePointGrant', () => {
  let mockOnGrantSuccess: jest.Mock

  beforeEach(() => {
    jest.clearAllMocks()
    mockOnGrantSuccess = jest.fn().mockResolvedValue(undefined)
  })

  describe('초기 상태', () => {
    it('초기 상태가 올바르게 설정되어야 함', () => {
      const { result } = renderHook(() =>
        usePointGrant({ onGrantSuccess: mockOnGrantSuccess })
      )

      expect(result.current.isDialogOpen).toBe(false)
      expect(result.current.selectedUser).toBeNull()
      expect(result.current.grantAmount).toBe('')
      expect(result.current.grantReason).toBe('')
      expect(result.current.isDeduction).toBe(false)
      expect(result.current.isGranting).toBe(false)
    })
  })

  describe('openGrantDialog', () => {
    it('지급 다이얼로그를 열 때 isDeduction이 false여야 함', () => {
      const { result } = renderHook(() =>
        usePointGrant({ onGrantSuccess: mockOnGrantSuccess })
      )

      act(() => {
        result.current.openGrantDialog(mockUser, false)
      })

      expect(result.current.isDialogOpen).toBe(true)
      expect(result.current.selectedUser).toEqual(mockUser)
      expect(result.current.isDeduction).toBe(false)
    })

    it('회수 다이얼로그를 열 때 isDeduction이 true여야 함', () => {
      const { result } = renderHook(() =>
        usePointGrant({ onGrantSuccess: mockOnGrantSuccess })
      )

      act(() => {
        result.current.openGrantDialog(mockUser, true)
      })

      expect(result.current.isDialogOpen).toBe(true)
      expect(result.current.selectedUser).toEqual(mockUser)
      expect(result.current.isDeduction).toBe(true)
    })
  })

  describe('resetDialog', () => {
    it('다이얼로그 상태를 초기화해야 함', () => {
      const { result } = renderHook(() =>
        usePointGrant({ onGrantSuccess: mockOnGrantSuccess })
      )

      // 먼저 상태 설정
      act(() => {
        result.current.openGrantDialog(mockUser, true)
        result.current.setGrantAmount('1000')
        result.current.setGrantReason('테스트 사유')
      })

      // 리셋
      act(() => {
        result.current.resetDialog()
      })

      expect(result.current.selectedUser).toBeNull()
      expect(result.current.grantAmount).toBe('')
      expect(result.current.grantReason).toBe('')
      expect(result.current.isDeduction).toBe(false)
    })
  })

  describe('handleGrantPoints', () => {
    it('포인트 지급 성공 시 콜백을 호출해야 함', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      })

      const { result } = renderHook(() =>
        usePointGrant({ onGrantSuccess: mockOnGrantSuccess })
      )

      act(() => {
        result.current.openGrantDialog(mockUser, false)
        result.current.setGrantAmount('1000')
        result.current.setGrantReason('이벤트 당첨')
      })

      await act(async () => {
        await result.current.handleGrantPoints()
      })

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/admin/points/grant',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            user_id: 'user-1',
            amount: 1000,
            reason: '이벤트 당첨',
            is_deduction: false,
          }),
        })
      )

      expect(mockOnGrantSuccess).toHaveBeenCalled()
      expect(result.current.isDialogOpen).toBe(false)
    })

    it('포인트 회수 시 is_deduction이 true로 전송되어야 함', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      })

      const { result } = renderHook(() =>
        usePointGrant({ onGrantSuccess: mockOnGrantSuccess })
      )

      act(() => {
        result.current.openGrantDialog(mockUser, true)
        result.current.setGrantAmount('500')
        result.current.setGrantReason('오지급 회수')
      })

      await act(async () => {
        await result.current.handleGrantPoints()
      })

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/admin/points/grant',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            user_id: 'user-1',
            amount: 500,
            reason: '오지급 회수',
            is_deduction: true,
          }),
        })
      )
    })

    it('API 오류 시 alert를 표시해야 함', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: '포인트 지급 실패' }),
      })

      const { result } = renderHook(() =>
        usePointGrant({ onGrantSuccess: mockOnGrantSuccess })
      )

      act(() => {
        result.current.openGrantDialog(mockUser, false)
        result.current.setGrantAmount('1000')
        result.current.setGrantReason('테스트')
      })

      await act(async () => {
        await result.current.handleGrantPoints()
      })

      expect(global.alert).toHaveBeenCalled()
      expect(mockOnGrantSuccess).not.toHaveBeenCalled()
    })

    it('사용자가 선택되지 않은 경우 처리하지 않아야 함', async () => {
      const { result } = renderHook(() =>
        usePointGrant({ onGrantSuccess: mockOnGrantSuccess })
      )

      await act(async () => {
        await result.current.handleGrantPoints()
      })

      expect(mockFetch).not.toHaveBeenCalled()
    })

    it('금액이 입력되지 않은 경우 처리하지 않아야 함', async () => {
      const { result } = renderHook(() =>
        usePointGrant({ onGrantSuccess: mockOnGrantSuccess })
      )

      act(() => {
        result.current.openGrantDialog(mockUser, false)
        result.current.setGrantReason('테스트')
        // grantAmount를 설정하지 않음
      })

      await act(async () => {
        await result.current.handleGrantPoints()
      })

      expect(mockFetch).not.toHaveBeenCalled()
    })

    it('사유가 입력되지 않은 경우 처리하지 않아야 함', async () => {
      const { result } = renderHook(() =>
        usePointGrant({ onGrantSuccess: mockOnGrantSuccess })
      )

      act(() => {
        result.current.openGrantDialog(mockUser, false)
        result.current.setGrantAmount('1000')
        // grantReason을 설정하지 않음
      })

      await act(async () => {
        await result.current.handleGrantPoints()
      })

      expect(mockFetch).not.toHaveBeenCalled()
    })
  })

  describe('상태 업데이트', () => {
    it('setGrantAmount가 올바르게 동작해야 함', () => {
      const { result } = renderHook(() =>
        usePointGrant({ onGrantSuccess: mockOnGrantSuccess })
      )

      act(() => {
        result.current.setGrantAmount('5000')
      })

      expect(result.current.grantAmount).toBe('5000')
    })

    it('setGrantReason이 올바르게 동작해야 함', () => {
      const { result } = renderHook(() =>
        usePointGrant({ onGrantSuccess: mockOnGrantSuccess })
      )

      act(() => {
        result.current.setGrantReason('테스트 사유')
      })

      expect(result.current.grantReason).toBe('테스트 사유')
    })

    it('setIsDialogOpen이 올바르게 동작해야 함', () => {
      const { result } = renderHook(() =>
        usePointGrant({ onGrantSuccess: mockOnGrantSuccess })
      )

      act(() => {
        result.current.setIsDialogOpen(true)
      })

      expect(result.current.isDialogOpen).toBe(true)

      act(() => {
        result.current.setIsDialogOpen(false)
      })

      expect(result.current.isDialogOpen).toBe(false)
    })
  })
})
