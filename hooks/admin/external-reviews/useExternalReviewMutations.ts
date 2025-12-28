'use client'

/**
 * useExternalReviewMutations Hook
 *
 * 외부 리뷰 검증/승인/거부 처리
 */

import { useState, useCallback } from 'react'
import { toast } from 'sonner'
import { verifyExternalReview, updateExternalReviewStatus } from '@/lib/services/reviewService'
import type { ExternalReviewListItem as ExternalReviewResponse } from '@/types/review'

// =============================================================================
// Types
// =============================================================================

export interface UseExternalReviewMutationsOptions {
  /** 리뷰 목록 업데이트 */
  setReviews: React.Dispatch<React.SetStateAction<ExternalReviewResponse[]>>
}

export interface UseExternalReviewMutationsReturn {
  /** 검증 중인 리뷰 ID */
  verifying: string | null
  /** 업데이트 중인 리뷰 ID */
  updating: string | null
  /** 검증 처리 */
  handleVerify: (id: string) => Promise<void>
  /** 승인 처리 */
  handleApprove: (id: string, adminComment: string, paybackAmount: number) => void
  /** 거부 처리 */
  handleReject: (id: string, adminComment: string) => void
}

// =============================================================================
// Hook Implementation
// =============================================================================

/**
 * 외부 리뷰 뮤테이션 훅
 *
 * @example
 * ```tsx
 * const { verifying, handleVerify, handleApprove, handleReject } = useExternalReviewMutations({
 *   setReviews,
 * })
 * ```
 */
export function useExternalReviewMutations({
  setReviews,
}: UseExternalReviewMutationsOptions): UseExternalReviewMutationsReturn {
  const [verifying, setVerifying] = useState<string | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)

  const handleVerify = useCallback(async (id: string) => {
    setVerifying(id)

    try {
      const result = await verifyExternalReview(id)

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Verification failed')
      }

      const verifyData = result.data

      setReviews((prev) =>
        prev.map((review) => {
          if (review.id === id) {
            return {
              ...review,
              status: verifyData.status as ExternalReviewResponse['status'],
              title: verifyData.title || review.title,
              content_preview: verifyData.content_preview || review.content_preview,
              keyword_matched: verifyData.match_result
                ? [...verifyData.match_result.title_matched, ...verifyData.match_result.content_matched]
                : [],
              verified_at: new Date().toISOString(),
            }
          }
          return review
        })
      )

      if (verifyData.match_result?.passed) {
        toast.success(`검증 완료: ${verifyData.match_result.message}`)
      } else if (verifyData.match_result && !verifyData.match_result.passed) {
        toast.warning(`키워드 매칭 실패: ${verifyData.match_result.message || '수동 검토가 필요합니다.'}`)
      } else {
        toast.warning(`크롤링 실패: ${verifyData.error_message || '수동 검토로 전환되었습니다.'}`)
      }
    } catch (err) {
      console.error('Verify error:', err)
      toast.error(err instanceof Error ? err.message : 'Verification failed')
    } finally {
      setVerifying(null)
    }
  }, [setReviews])

  const handleUpdateReview = useCallback(async (
    id: string,
    status: 'approved' | 'rejected',
    adminComment: string,
    paybackAmount: number
  ) => {
    setUpdating(id)
    try {
      const result = await updateExternalReviewStatus({
        review_id: id,
        status,
        admin_comment: adminComment,
        payback_amount: paybackAmount,
      })

      if (!result.success) {
        throw new Error(result.error || `${status === 'approved' ? '승인' : '거부'} 실패`)
      }

      const paybackResult = result.data?.payback_result

      setReviews((prevReviews) =>
        prevReviews.map((review) =>
          review.id === id
            ? {
                ...review,
                status,
                admin_comment: adminComment,
                payback_amount: paybackAmount,
                payback_status: paybackResult?.success ? 'paid' as const : review.payback_status,
              }
            : review
        )
      )

      if (status === 'approved') {
        if (paybackResult?.success) {
          toast.success(`승인 완료! 페이백 ${paybackAmount.toLocaleString()}원이 환불 처리되었습니다.`)
        } else if (paybackResult?.error) {
          toast.warning(`승인되었으나 페이백 환불 실패: ${paybackResult.error}`)
        } else {
          toast.success('승인되었습니다. 페이백은 별도 처리가 필요합니다.')
        }
      } else {
        toast.success('거부되었습니다.')
      }
    } catch (err) {
      console.error('Update error:', err)
      toast.error(err instanceof Error ? err.message : '처리 중 오류가 발생했습니다.')
    } finally {
      setUpdating(null)
    }
  }, [setReviews])

  const handleApprove = useCallback((id: string, adminComment: string, paybackAmount: number) => {
    handleUpdateReview(id, 'approved', adminComment, paybackAmount)
  }, [handleUpdateReview])

  const handleReject = useCallback((id: string, adminComment: string) => {
    handleUpdateReview(id, 'rejected', adminComment, 0)
  }, [handleUpdateReview])

  return {
    verifying,
    updating,
    handleVerify,
    handleApprove,
    handleReject,
  }
}
