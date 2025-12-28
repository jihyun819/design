import { useState, useEffect, useCallback } from 'react'
import { ReviewWithUser } from '@/types/review'
import { toast } from 'sonner'
import {
  getInternalReviews,
  toggleInternalReviewPublic,
  deleteInternalReview,
} from '@/lib/services/reviewService'

export interface ReviewStats {
  total: number
  public: number
  private: number
  average_rating: number
}

interface UseAdminReviewsReturn {
  reviews: ReviewWithUser[]
  stats: ReviewStats
  isLoading: boolean
  error: string | null
  updatingReviewId: string | null
  fetchReviews: () => Promise<void>
  handleTogglePublic: (id: string) => Promise<void>
  handleDelete: (id: string) => Promise<void>
}

const INITIAL_STATS: ReviewStats = {
  total: 0,
  public: 0,
  private: 0,
  average_rating: 0,
}

/**
 * 관리자 리뷰 관리 훅
 * - 리뷰 목록 조회
 * - 공개/비공개 토글 (낙관적 업데이트)
 * - 삭제 (낙관적 업데이트)
 * - 통계 관리
 */
export function useAdminReviews(): UseAdminReviewsReturn {
  const [reviews, setReviews] = useState<ReviewWithUser[]>([])
  const [stats, setStats] = useState<ReviewStats>(INITIAL_STATS)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingReviewId, setUpdatingReviewId] = useState<string | null>(null)

  const fetchReviews = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      const result = await getInternalReviews({ limit: 100 })

      if (result.success && result.data) {
        setReviews(result.data.reviews)
        setStats(result.data.stats)
      } else {
        throw new Error(result.error || 'Unknown error occurred')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load reviews'
      setError(errorMessage)
      console.error('Error fetching reviews:', err)
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Load reviews on mount
  useEffect(() => {
    fetchReviews()
  }, [fetchReviews])

  const handleTogglePublic = useCallback(async (id: string) => {
    const review = reviews.find((r) => r.id === id)
    if (!review) return

    // 이전 상태 저장 (rollback을 위해)
    const previousReviews = reviews
    const previousStats = stats

    try {
      setUpdatingReviewId(id)
      setError(null)

      // 낙관적 업데이트
      const newIsPublic = !review.is_public
      setReviews(
        reviews.map((r) => (r.id === id ? { ...r, is_public: newIsPublic } : r))
      )

      // 통계 업데이트
      setStats({
        ...stats,
        public: newIsPublic ? stats.public + 1 : stats.public - 1,
        private: newIsPublic ? stats.private - 1 : stats.private + 1,
      })

      // API 호출
      const result = await toggleInternalReviewPublic(id, newIsPublic)

      if (!result.success) {
        throw new Error(result.error || 'Failed to update review')
      }

      toast.success(newIsPublic ? '리뷰가 공개되었습니다' : '리뷰가 비공개되었습니다')
    } catch (err) {
      // Rollback on error
      setReviews(previousReviews)
      setStats(previousStats)

      const errorMessage = err instanceof Error ? err.message : 'Failed to update review'
      setError(errorMessage)
      console.error('Error toggling review visibility:', err)
      toast.error(errorMessage)
    } finally {
      setUpdatingReviewId(null)
    }
  }, [reviews, stats])

  const handleDelete = useCallback(async (id: string) => {
    if (!confirm('리뷰를 삭제하시겠습니까?')) {
      return
    }

    // 삭제할 리뷰 정보
    const reviewToDelete = reviews.find((r) => r.id === id)
    if (!reviewToDelete) return

    // 이전 상태 저장 (rollback을 위해)
    const previousReviews = reviews
    const previousStats = stats

    try {
      setUpdatingReviewId(id)
      setError(null)

      // 낙관적 업데이트
      setReviews(reviews.filter((r) => r.id !== id))

      // 통계 업데이트
      setStats({
        ...stats,
        total: stats.total - 1,
        public: reviewToDelete.is_public ? stats.public - 1 : stats.public,
        private: !reviewToDelete.is_public ? stats.private - 1 : stats.private,
      })

      // API 호출
      const result = await deleteInternalReview(id)

      if (!result.success) {
        throw new Error(result.error || 'Failed to delete review')
      }

      toast.success('리뷰가 삭제되었습니다')
    } catch (err) {
      // Rollback on error
      setReviews(previousReviews)
      setStats(previousStats)

      const errorMessage = err instanceof Error ? err.message : 'Failed to delete review'
      setError(errorMessage)
      console.error('Error deleting review:', err)
      toast.error(errorMessage)
    } finally {
      setUpdatingReviewId(null)
    }
  }, [reviews, stats])

  return {
    reviews,
    stats,
    isLoading,
    error,
    updatingReviewId,
    fetchReviews,
    handleTogglePublic,
    handleDelete,
  }
}