/**
 * Review Service Layer
 *
 * SOLID 원칙 적용:
 * - D (Dependency Inversion): 컴포넌트가 구체적인 구현이 아닌 추상화된 서비스에 의존
 * - S (Single Responsibility): API 호출 로직만 담당
 */

import { adminApi } from '@/lib/api-client'
import type { Review, ExternalReview, ExternalReviewListItem, ReviewWithUser } from '@/types/review'

// ============================================
// Types
// ============================================

// 내부 리뷰는 Review 타입 재사용
export type InternalReview = ReviewWithUser

// 외부 리뷰는 ExternalReviewListItem 타입 재사용
export type { ExternalReviewListItem as ExternalReview }

export interface ReviewStats {
  total: number
  public: number
  private: number
  average_rating: number
}

export interface ServiceResponse<T> {
  success: boolean
  data?: T
  error?: string
}

// ============================================
// Internal Reviews (사용자 리뷰)
// ============================================

/**
 * 내부 리뷰 제출
 */
export async function submitInternalReview(params: {
  report_id: string
  rating: number
  comment: string
  is_public: boolean
}): Promise<ServiceResponse<InternalReview>> {
  try {
    const response = await fetch('/api/reviews', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '리뷰 제출에 실패했습니다.',
      }
    }

    return {
      success: true,
      data: data.review,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}

/**
 * 내부 리뷰 목록 조회 (관리자)
 */
export async function getInternalReviews(
  params: PaginationParams & { is_public?: boolean } = {}
): Promise<
  ServiceResponse<{
    reviews: InternalReview[]
    stats: ReviewStats
    pagination: { total: number; limit: number; offset: number; has_more: boolean }
  }>
> {
  try {
    const queryParams = new URLSearchParams()
    if (params.limit) queryParams.set('limit', params.limit.toString())
    if (params.offset) queryParams.set('offset', params.offset.toString())
    if (params.is_public !== undefined) queryParams.set('is_public', params.is_public.toString())

    const url = `/api/admin/reviews${queryParams.toString() ? `?${queryParams.toString()}` : ''}`
    const response = await adminApi.get(url)
    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '리뷰 목록을 불러오지 못했습니다.',
      }
    }

    return {
      success: true,
      data: {
        reviews: data.reviews || [],
        stats: data.stats || { total: 0, public: 0, private: 0, average_rating: 0 },
        pagination: data.pagination || { total: 0, limit: 50, offset: 0, has_more: false },
      },
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}

/**
 * 내부 리뷰 공개 여부 토글 (관리자)
 */
export async function toggleInternalReviewPublic(
  reviewId: string,
  isPublic: boolean
): Promise<ServiceResponse<void>> {
  try {
    const response = await adminApi.put('/api/admin/reviews', {
      review_id: reviewId,
      is_public: isPublic,
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '리뷰 업데이트에 실패했습니다.',
      }
    }

    return {
      success: true,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}

/**
 * 내부 리뷰 삭제 (관리자)
 */
export async function deleteInternalReview(reviewId: string): Promise<ServiceResponse<void>> {
  try {
    const response = await adminApi.put('/api/admin/reviews', {
      review_id: reviewId,
      action: 'delete',
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '리뷰 삭제에 실패했습니다.',
      }
    }

    return {
      success: true,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}

// ============================================
// External Reviews (외부 블로그 리뷰)
// ============================================

/**
 * 외부 리뷰 제출
 * report_id는 선택적 - 보고서 없이도 외부 리뷰 제출 가능
 */
export async function submitExternalReview(params: {
  report_id?: string
  blog_url: string
}): Promise<ServiceResponse<ExternalReview>> {
  try {
    const response = await fetch('/api/external-reviews', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '외부 리뷰 제출에 실패했습니다.',
      }
    }

    return {
      success: true,
      data: data.external_review,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}

export interface PaginationParams {
  limit?: number
  offset?: number
  status?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    total: number
    limit: number
    offset: number
    has_more: boolean
  }
}

/**
 * 외부 리뷰 목록 조회 (관리자)
 * API 응답에는 user_name, user_email, title, content_preview 포함
 */
export async function getExternalReviews(
  params: PaginationParams = {}
): Promise<ServiceResponse<PaginatedResponse<ExternalReviewListItem>>> {
  try {
    const queryParams = new URLSearchParams()
    if (params.limit) queryParams.set('limit', params.limit.toString())
    if (params.offset) queryParams.set('offset', params.offset.toString())
    if (params.status) queryParams.set('status', params.status)

    const url = `/api/admin/external-reviews${queryParams.toString() ? `?${queryParams.toString()}` : ''}`
    const response = await adminApi.get(url)
    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '외부 리뷰 목록을 불러오지 못했습니다.',
      }
    }

    return {
      success: true,
      data: {
        data: data.external_reviews || [],
        pagination: data.pagination || { total: 0, limit: 20, offset: 0, has_more: false },
      },
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}

/**
 * 외부 리뷰 검증 (크롤링 + 키워드 매칭)
 */
export async function verifyExternalReview(
  reviewId: string
): Promise<ServiceResponse<{
  platform: string
  title: string
  content_preview: string
  status: string
  match_result?: {
    passed: boolean
    title_matched: string[]
    content_matched: string[]
    score: number
    message: string
  }
  error_message?: string
}>> {
  try {
    const response = await adminApi.post(`/api/admin/external-reviews/${reviewId}/verify`)

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error_message || '검증에 실패했습니다.',
      }
    }

    return {
      success: true,
      data,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}

/**
 * 외부 리뷰 승인/거부 응답 타입
 */
export interface UpdateExternalReviewResponse {
  payback_result?: {
    success: boolean
    error?: string
  }
  // 포인트 시스템 결과 (새로 추가)
  points_result?: {
    success: boolean
    points?: number
    tier_name?: string
    error?: string
  }
}

/**
 * 외부 리뷰 승인/거부 (관리자)
 */
export async function updateExternalReviewStatus(params: {
  review_id: string
  status: 'approved' | 'rejected'
  admin_comment: string
  payback_amount: number
}): Promise<ServiceResponse<UpdateExternalReviewResponse>> {
  try {
    const response = await adminApi.put(`/api/admin/external-reviews/${params.review_id}`, {
      status: params.status,
      admin_comment: params.admin_comment,
      payback_amount: params.payback_amount,
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || `${params.status === 'approved' ? '승인' : '거부'}에 실패했습니다.`,
      }
    }

    return {
      success: true,
      data: {
        payback_result: data.payback_result,
      },
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}
