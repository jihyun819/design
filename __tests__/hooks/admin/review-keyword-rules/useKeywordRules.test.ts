/**
 * useKeywordRules Hook Tests
 *
 * 키워드 규칙 목록 조회 훅 테스트
 */

import { renderHook, act, waitFor } from '@testing-library/react'
import { useKeywordRules } from '@/hooks/admin/review-keyword-rules/useKeywordRules'
import { toast } from 'sonner'
import type { ReviewKeywordRule } from '@/types/admin/review-keyword-rules'

// Mock dependencies
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
  },
}))

const mockFetch = jest.fn()
global.fetch = mockFetch

const mockToast = toast as jest.Mocked<typeof toast>

// =============================================================================
// Test Data
// =============================================================================

const mockRules: ReviewKeywordRule[] = [
  {
    id: 'rule-1',
    rule_id: 'rule_001',
    rule_name: '필수 키워드',
    target: 'both',
    keywords: ['사주', '운세', '럭키베리'],
    condition: 'any_required',
    min_count: 1,
    score: 30,
    tier_id: 'tier_a',
    is_active: true,
    created_at: '2025-12-01T00:00:00Z',
  },
  {
    id: 'rule-2',
    rule_id: 'rule_002',
    rule_name: '보너스 키워드',
    target: 'content',
    keywords: ['추천', '좋아요'],
    condition: 'any_optional',
    min_count: 2,
    score: 10,
    tier_id: 'tier_b',
    is_active: false,
    created_at: '2025-12-02T00:00:00Z',
  },
]

// =============================================================================
// Tests
// =============================================================================

describe('useKeywordRules', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('초기 상태', () => {
    it('초기 로딩 상태가 true여야 함', () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ rules: [] }),
      })

      const { result } = renderHook(() => useKeywordRules())

      expect(result.current.loading).toBe(true)
      expect(result.current.rules).toEqual([])
    })
  })

  describe('fetchRules', () => {
    it('규칙 목록을 성공적으로 조회해야 함', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ rules: mockRules }),
      })

      const { result } = renderHook(() => useKeywordRules())

      await act(async () => {
        await result.current.fetchRules()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.rules).toHaveLength(2)
    })

    it('API 오류 시 에러 토스트를 표시해야 함', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: '서버 오류' }),
      })

      const { result } = renderHook(() => useKeywordRules())

      await act(async () => {
        await result.current.fetchRules()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(mockToast.error).toHaveBeenCalled()
    })
  })

  describe('setRules', () => {
    it('규칙 목록을 직접 업데이트할 수 있어야 함', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ rules: mockRules }),
      })

      const { result } = renderHook(() => useKeywordRules())

      await act(async () => {
        await result.current.fetchRules()
      })

      // 규칙 활성화 상태 변경
      act(() => {
        result.current.setRules((prev) =>
          prev.map((r) => (r.id === 'rule-2' ? { ...r, is_active: true } : r))
        )
      })

      expect(result.current.rules.find((r) => r.id === 'rule-2')?.is_active).toBe(true)
    })
  })

  describe('규칙 데이터 검증', () => {
    it('규칙 필드가 올바르게 매핑되어야 함', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ rules: mockRules }),
      })

      const { result } = renderHook(() => useKeywordRules())

      await act(async () => {
        await result.current.fetchRules()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      const firstRule = result.current.rules[0]
      expect(firstRule.rule_name).toBe('필수 키워드')
      expect(firstRule.keywords).toEqual(['사주', '운세', '럭키베리'])
      expect(firstRule.condition).toBe('any_required')
      expect(firstRule.is_active).toBe(true)
    })
  })
})
