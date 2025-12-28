/**
 * useExternalReviewMutations Hook Tests
 *
 * 외부 리뷰 검증/승인/거부 처리 훅 테스트
 */

import { renderHook, act, waitFor } from '@testing-library/react'
import { useExternalReviewMutations } from '@/hooks/admin/external-reviews/useExternalReviewMutations'
import * as reviewService from '@/lib/services/reviewService'
import { toast } from 'sonner'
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
const mockToast = toast as jest.Mocked<typeof toast>

// =============================================================================
// Tests
// =============================================================================

describe('useExternalReviewMutations', () => {
  let mockSetReviews: jest.Mock

  beforeEach(() => {
    jest.clearAllMocks()
    mockSetReviews = jest.fn()
  })

  describe('초기 상태', () => {
    it('초기 상태가 null이어야 함', () => {
      const { result } = renderHook(() =>
        useExternalReviewMutations({ setReviews: mockSetReviews })
      )

      expect(result.current.verifying).toBeNull()
      expect(result.current.updating).toBeNull()
    })
  })

  describe('handleVerify', () => {
    it('검증 성공 시 리뷰를 업데이트하고 성공 토스트를 표시해야 함', async () => {
      mockReviewService.verifyExternalReview.mockResolvedValue({
        success: true,
        data: {
          status: 'verified',
          title: '검증된 제목',
          content_preview: '검증된 내용',
          match_result: {
            passed: true,
            title_matched: ['사주'],
            content_matched: ['운세'],
            score: 85,
            message: '키워드 매칭 성공',
          },
        },
      })

      const { result } = renderHook(() =>
        useExternalReviewMutations({ setReviews: mockSetReviews })
      )

      await act(async () => {
        await result.current.handleVerify('review-1')
      })

      expect(mockReviewService.verifyExternalReview).toHaveBeenCalledWith('review-1')
      expect(mockSetReviews).toHaveBeenCalled()
      expect(mockToast.success).toHaveBeenCalledWith(expect.stringContaining('검증 완료'))
      expect(result.current.verifying).toBeNull()
    })

    it('키워드 매칭 실패 시 경고 토스트를 표시해야 함', async () => {
      mockReviewService.verifyExternalReview.mockResolvedValue({
        success: true,
        data: {
          status: 'manual_review',
          title: '제목',
          content_preview: '내용',
          match_result: {
            passed: false,
            title_matched: [],
            content_matched: [],
            score: 20,
            message: '키워드가 충분하지 않습니다',
          },
        },
      })

      const { result } = renderHook(() =>
        useExternalReviewMutations({ setReviews: mockSetReviews })
      )

      await act(async () => {
        await result.current.handleVerify('review-1')
      })

      expect(mockToast.warning).toHaveBeenCalledWith(expect.stringContaining('키워드 매칭 실패'))
    })

    it('API 오류 시 에러 토스트를 표시해야 함', async () => {
      mockReviewService.verifyExternalReview.mockResolvedValue({
        success: false,
        error: '검증 실패',
      })

      const { result } = renderHook(() =>
        useExternalReviewMutations({ setReviews: mockSetReviews })
      )

      await act(async () => {
        await result.current.handleVerify('review-1')
      })

      expect(mockToast.error).toHaveBeenCalledWith('검증 실패')
    })
  })

  describe('handleApprove', () => {
    it('승인 성공 시 리뷰를 업데이트하고 성공 토스트를 표시해야 함', async () => {
      mockReviewService.updateExternalReviewStatus.mockResolvedValue({
        success: true,
        data: {
          payback_result: { success: true },
        },
      })

      const { result } = renderHook(() =>
        useExternalReviewMutations({ setReviews: mockSetReviews })
      )

      await act(async () => {
        result.current.handleApprove('review-1', '좋은 리뷰입니다', 5000)
      })

      await waitFor(() => {
        expect(mockReviewService.updateExternalReviewStatus).toHaveBeenCalledWith({
          review_id: 'review-1',
          status: 'approved',
          admin_comment: '좋은 리뷰입니다',
          payback_amount: 5000,
        })
      })

      expect(mockSetReviews).toHaveBeenCalled()
      expect(mockToast.success).toHaveBeenCalledWith(expect.stringContaining('승인 완료'))
    })

    it('페이백 실패 시 경고 토스트를 표시해야 함', async () => {
      mockReviewService.updateExternalReviewStatus.mockResolvedValue({
        success: true,
        data: {
          payback_result: { success: false, error: '잔액 부족' },
        },
      })

      const { result } = renderHook(() =>
        useExternalReviewMutations({ setReviews: mockSetReviews })
      )

      await act(async () => {
        result.current.handleApprove('review-1', '', 5000)
      })

      await waitFor(() => {
        expect(mockToast.warning).toHaveBeenCalledWith(expect.stringContaining('페이백 환불 실패'))
      })
    })
  })

  describe('handleReject', () => {
    it('거부 성공 시 리뷰를 업데이트하고 성공 토스트를 표시해야 함', async () => {
      mockReviewService.updateExternalReviewStatus.mockResolvedValue({
        success: true,
        data: {},
      })

      const { result } = renderHook(() =>
        useExternalReviewMutations({ setReviews: mockSetReviews })
      )

      await act(async () => {
        result.current.handleReject('review-1', '키워드가 부족합니다')
      })

      await waitFor(() => {
        expect(mockReviewService.updateExternalReviewStatus).toHaveBeenCalledWith({
          review_id: 'review-1',
          status: 'rejected',
          admin_comment: '키워드가 부족합니다',
          payback_amount: 0,
        })
      })

      expect(mockToast.success).toHaveBeenCalledWith('거부되었습니다.')
    })

    it('API 오류 시 에러 토스트를 표시해야 함', async () => {
      mockReviewService.updateExternalReviewStatus.mockResolvedValue({
        success: false,
        error: '거부 처리 실패',
      })

      const { result } = renderHook(() =>
        useExternalReviewMutations({ setReviews: mockSetReviews })
      )

      await act(async () => {
        result.current.handleReject('review-1', '')
      })

      await waitFor(() => {
        expect(mockToast.error).toHaveBeenCalledWith('거부 처리 실패')
      })
    })
  })
})
