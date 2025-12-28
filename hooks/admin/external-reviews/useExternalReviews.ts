'use client'

/**
 * useExternalReviews Hook
 *
 * 외부 리뷰 목록 조회 및 상태 관리
 */

import { useState, useCallback, useMemo } from 'react'
import { toast } from 'sonner'
import { getExternalReviews } from '@/lib/services/reviewService'
import type { ExternalReviewListItem as ExternalReviewResponse } from '@/types/review'

// =============================================================================
// Types
// =============================================================================

export type FilterStatus = 'all' | 'pending' | 'pending_verification' | 'verified' | 'manual_review' | 'approved' | 'rejected'

export interface ReviewStats {
  pending: number
  pending_verification: number
  verified: number
  manual_review: number
  approved: number
  rejected: number
}

export interface UseExternalReviewsReturn {
  /** 리뷰 목록 */
  reviews: ExternalReviewResponse[]
  /** 리뷰 목록 직접 설정 */
  setReviews: React.Dispatch<React.SetStateAction<ExternalReviewResponse[]>>
  /** 필터링된 리뷰 목록 */
  filteredReviews: ExternalReviewResponse[]
  /** 로딩 상태 */
  loading: boolean
  /** 에러 메시지 */
  error: string | null
  /** 필터 상태 */
  filter: FilterStatus
  /** 필터 설정 */
  setFilter: (filter: FilterStatus) => void
  /** 통계 */
  stats: ReviewStats
  /** 리뷰 목록 조회 */
  fetchReviews: () => Promise<void>
}

// =============================================================================
// Hook Implementation
// =============================================================================

/**
 * 외부 리뷰 목록 조회 훅
 *
 * @example
 * ```tsx
 * const { reviews, filteredReviews, stats, fetchReviews } = useExternalReviews()
 * ```
 */
export function useExternalReviews(): UseExternalReviewsReturn {
  const [reviews, setReviews] = useState<ExternalReviewResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<FilterStatus>('all')

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const result = await getExternalReviews()

      if (result.success && result.data) {
        setReviews(result.data.data)
      } else {
        throw new Error(result.error || 'Failed to fetch reviews')
      }
    } catch (err) {
      console.error('Fetch error:', err)
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  const filteredReviews = useMemo(() => {
    return filter === 'all' ? reviews : reviews.filter((r) => r.status === filter)
  }, [filter, reviews])

  const stats = useMemo(() => ({
    pending: reviews.filter((r) => r.status === 'pending').length,
    pending_verification: reviews.filter((r) => r.status === 'pending_verification').length,
    verified: reviews.filter((r) => r.status === 'verified').length,
    manual_review: reviews.filter((r) => r.status === 'manual_review').length,
    approved: reviews.filter((r) => r.status === 'approved').length,
    rejected: reviews.filter((r) => r.status === 'rejected').length,
  }), [reviews])

  return {
    reviews,
    setReviews,
    filteredReviews,
    loading,
    error,
    filter,
    setFilter,
    stats,
    fetchReviews,
  }
}
