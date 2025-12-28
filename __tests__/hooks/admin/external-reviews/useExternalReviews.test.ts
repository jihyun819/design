/**
 * useExternalReviews Hook Tests
 *
 * 외부 리뷰 목록 조회 및 상태 관리 훅 테스트
 */

import { renderHook, act, waitFor } from '@testing-library/react'
import { useExternalReviews } from '@/hooks/admin/external-reviews/useExternalReviews'
import * as reviewService from '@/lib/services/reviewService'
import type { ExternalReviewListItem } from '@/types/review'

// Mock dependencies
jest.mock('@/lib/services/reviewService')
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
  },
}))

const mockReviewService = reviewService as jest.Mocked<typeof reviewService>

// =============================================================================
// Test Data
// =============================================================================

const mockReviews: ExternalReviewListItem[] = [
  {
    id: 'review-1',
    user_id: 'user-1',
    report_id: 'report-1',
    blog_url: 'https://blog.naver.com/test1',
    user_name: '김철수',
    user_email: 'kim@test.com',
    title: '사주 후기',
    content_preview: '정말 좋았습니다...',
    keyword_matched: ['사주', '운세'],
    status: 'pending',
    created_at: '2025-12-28T10:00:00Z',
  },
  {
    id: 'review-2',
    user_id: 'user-2',
    report_id: 'report-2',
    blog_url: 'https://blog.naver.com/test2',
    user_name: '이영희',
    user_email: 'lee@test.com',
    title: '운세 리뷰',
    content_preview: '추천합니다...',
    keyword_matched: ['운세'],
    status: 'verified',
    created_at: '2025-12-28T11:00:00Z',
  },
  {
    id: 'review-3',
    user_id: 'user-3',
    report_id: 'report-3',
    blog_url: 'https://tistory.com/test3',
    user_name: '박민수',
    user_email: 'park@test.com',
    title: '럭키베리 후기',
    content_preview: '괜찮았어요...',
    keyword_matched: [],
    status: 'approved',
    created_at: '2025-12-28T12:00:00Z',
  },
]

// =============================================================================
// Tests
// =============================================================================

describe('useExternalReviews', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('초기 상태', () => {
    it('초기 로딩 상태가 true여야 함', () => {
      mockReviewService.getExternalReviews.mockResolvedValue({
        success: true,
        data: { data: [], pagination: { total: 0, limit: 20, offset: 0, has_more: false } },
      })

      const { result } = renderHook(() => useExternalReviews())

      expect(result.current.loading).toBe(true)
      expect(result.current.reviews).toEqual([])
      expect(result.current.filter).toBe('all')
    })
  })

  describe('fetchReviews', () => {
    it('리뷰 목록을 성공적으로 조회해야 함', async () => {
      mockReviewService.getExternalReviews.mockResolvedValue({
        success: true,
        data: { data: mockReviews, pagination: { total: 3, limit: 20, offset: 0, has_more: false } },
      })

      const { result } = renderHook(() => useExternalReviews())

      await act(async () => {
        await result.current.fetchReviews()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.reviews).toHaveLength(3)
      expect(result.current.error).toBeNull()
    })

    it('API 오류 시 에러 상태를 설정해야 함', async () => {
      mockReviewService.getExternalReviews.mockResolvedValue({
        success: false,
        error: '서버 오류',
      })

      const { result } = renderHook(() => useExternalReviews())

      await act(async () => {
        await result.current.fetchReviews()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.error).toBe('서버 오류')
      expect(result.current.reviews).toEqual([])
    })
  })

  describe('필터링', () => {
    it('상태별 필터링이 작동해야 함', async () => {
      mockReviewService.getExternalReviews.mockResolvedValue({
        success: true,
        data: { data: mockReviews, pagination: { total: 3, limit: 20, offset: 0, has_more: false } },
      })

      const { result } = renderHook(() => useExternalReviews())

      await act(async () => {
        await result.current.fetchReviews()
      })

      // pending 필터
      act(() => {
        result.current.setFilter('pending')
      })

      expect(result.current.filter).toBe('pending')
      expect(result.current.filteredReviews).toHaveLength(1)
      expect(result.current.filteredReviews[0].status).toBe('pending')

      // verified 필터
      act(() => {
        result.current.setFilter('verified')
      })

      expect(result.current.filteredReviews).toHaveLength(1)
      expect(result.current.filteredReviews[0].status).toBe('verified')

      // all 필터
      act(() => {
        result.current.setFilter('all')
      })

      expect(result.current.filteredReviews).toHaveLength(3)
    })
  })

  describe('통계 계산', () => {
    it('상태별 통계가 정확해야 함', async () => {
      mockReviewService.getExternalReviews.mockResolvedValue({
        success: true,
        data: { data: mockReviews, pagination: { total: 3, limit: 20, offset: 0, has_more: false } },
      })

      const { result } = renderHook(() => useExternalReviews())

      await act(async () => {
        await result.current.fetchReviews()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.stats).toEqual({
        pending: 1,
        pending_verification: 0,
        verified: 1,
        manual_review: 0,
        approved: 1,
        rejected: 0,
      })
    })
  })

  describe('setReviews', () => {
    it('리뷰 목록을 직접 업데이트할 수 있어야 함', async () => {
      mockReviewService.getExternalReviews.mockResolvedValue({
        success: true,
        data: { data: mockReviews, pagination: { total: 3, limit: 20, offset: 0, has_more: false } },
      })

      const { result } = renderHook(() => useExternalReviews())

      await act(async () => {
        await result.current.fetchReviews()
      })

      // 리뷰 상태 업데이트
      act(() => {
        result.current.setReviews((prev) =>
          prev.map((r) => (r.id === 'review-1' ? { ...r, status: 'approved' as const } : r))
        )
      })

      expect(result.current.reviews.find((r) => r.id === 'review-1')?.status).toBe('approved')
      expect(result.current.stats.pending).toBe(0)
      expect(result.current.stats.approved).toBe(2)
    })
  })
})
