/**
 * IInternalReviewRepository
 *
 * 내부 리뷰 저장소 포트
 */

import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { UserId } from '@/domain/value-objects'
import { InternalReview, ReviewId, ReviewNotFoundError } from '@/domain/review'

/**
 * 내부 리뷰 저장소 인터페이스
 */
export interface IInternalReviewRepository {
  /**
   * ID로 리뷰 조회
   */
  findById(id: ReviewId): Promise<Result<InternalReview, ReviewNotFoundError | InfrastructureError>>

  /**
   * 사용자 ID로 리뷰 목록 조회
   */
  findByUserId(
    userId: UserId,
    options?: { limit?: number; offset?: number }
  ): Promise<Result<InternalReview[], InfrastructureError>>

  /**
   * 보고서 ID로 리뷰 조회
   */
  findByReportId(reportId: string): Promise<Result<InternalReview | null, InfrastructureError>>

  /**
   * 공개 리뷰 목록 조회
   */
  findPublicReviews(options?: {
    limit?: number
    offset?: number
  }): Promise<Result<InternalReview[], InfrastructureError>>

  /**
   * 사용자가 해당 보고서에 리뷰를 작성했는지 확인
   */
  existsByUserAndReport(userId: UserId, reportId: string): Promise<Result<boolean, InfrastructureError>>

  /**
   * 새 리뷰 저장
   */
  save(review: InternalReview): Promise<Result<void, InfrastructureError>>

  /**
   * 리뷰 업데이트
   */
  update(review: InternalReview): Promise<Result<void, InfrastructureError>>

  /**
   * 리뷰 삭제
   */
  delete(id: ReviewId): Promise<Result<void, InfrastructureError>>

  /**
   * 공개 리뷰 개수 조회
   */
  countPublicReviews(): Promise<Result<number, InfrastructureError>>
}
