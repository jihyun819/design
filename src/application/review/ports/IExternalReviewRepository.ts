/**
 * IExternalReviewRepository
 *
 * 외부 리뷰 (블로그 리뷰) 저장소 포트
 */

import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { UserId } from '@/domain/value-objects'
import { ExternalReview, ReviewId, ExternalReviewStatusValue, ReviewNotFoundError } from '@/domain/review'

/**
 * 외부 리뷰 필터 옵션
 */
export interface ExternalReviewFilterOptions {
  status?: ExternalReviewStatusValue
  startDate?: Date
  endDate?: Date
}

/**
 * 외부 리뷰 저장소 인터페이스
 */
export interface IExternalReviewRepository {
  /**
   * ID로 리뷰 조회
   */
  findById(id: ReviewId): Promise<Result<ExternalReview, ReviewNotFoundError | InfrastructureError>>

  /**
   * 사용자 ID로 리뷰 목록 조회
   */
  findByUserId(
    userId: UserId,
    options?: { limit?: number; offset?: number },
    filters?: ExternalReviewFilterOptions
  ): Promise<Result<ExternalReview[], InfrastructureError>>

  /**
   * 보고서 ID로 리뷰 조회
   */
  findByReportId(reportId: string): Promise<Result<ExternalReview | null, InfrastructureError>>

  /**
   * 블로그 URL로 리뷰 조회 (중복 체크용)
   */
  findByBlogUrl(
    userId: UserId,
    blogUrl: string
  ): Promise<Result<ExternalReview | null, InfrastructureError>>

  /**
   * 상태별 리뷰 목록 조회 (관리자용)
   */
  findByStatus(
    status: ExternalReviewStatusValue,
    options?: { limit?: number; offset?: number }
  ): Promise<Result<ExternalReview[], InfrastructureError>>

  /**
   * 검토 대기 리뷰 목록 (verified 또는 manual_review 상태)
   */
  findPendingReviews(options?: {
    limit?: number
    offset?: number
  }): Promise<Result<ExternalReview[], InfrastructureError>>

  /**
   * 새 리뷰 저장
   */
  save(review: ExternalReview): Promise<Result<void, InfrastructureError>>

  /**
   * 리뷰 업데이트
   */
  update(review: ExternalReview): Promise<Result<void, InfrastructureError>>

  /**
   * 검토 대기 리뷰 개수
   */
  countPendingReviews(): Promise<Result<number, InfrastructureError>>

  /**
   * 사용자의 리뷰 개수
   */
  countByUserId(
    userId: UserId,
    filters?: ExternalReviewFilterOptions
  ): Promise<Result<number, InfrastructureError>>
}
