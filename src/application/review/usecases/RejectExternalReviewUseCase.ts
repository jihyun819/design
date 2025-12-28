/**
 * RejectExternalReviewUseCase
 *
 * 외부 리뷰 거부 유스케이스 (관리자용)
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors/DomainError'
import { Guard } from '@/shared/guard'
import {
  ReviewId,
  ReviewNotFoundError,
  ReviewStateError,
} from '@/domain/review'
import { IExternalReviewRepository } from '../ports/IExternalReviewRepository'

/**
 * 리뷰 거부 입력
 */
export interface RejectExternalReviewInput {
  reviewId: string
  adminComment: string
  adminId: string
}

/**
 * 리뷰 거부 출력
 */
export interface RejectExternalReviewOutput {
  reviewId: string
  userId: string
  status: string
}

/**
 * 외부 리뷰 거부 유스케이스
 */
export class RejectExternalReviewUseCase {
  constructor(private readonly reviewRepository: IExternalReviewRepository) {}

  async execute(
    input: RejectExternalReviewInput
  ): Promise<
    Result<
      RejectExternalReviewOutput,
      ValidationError | ReviewNotFoundError | ReviewStateError | DomainError
    >
  > {
    // 1. ReviewId 생성
    const reviewIdResult = ReviewId.create(input.reviewId)
    if (reviewIdResult.isErr()) {
      return Result.err(reviewIdResult.getError())
    }
    const reviewId = reviewIdResult.getValue()

    // 2. 코멘트 검증
    const commentGuard = Guard.againstEmpty(input.adminComment, '거부 사유')
    if (commentGuard.isErr()) {
      return Result.err(commentGuard.getError())
    }

    // 3. 리뷰 조회
    const reviewResult = await this.reviewRepository.findById(reviewId)
    if (reviewResult.isErr()) {
      return Result.err(reviewResult.getError())
    }
    const review = reviewResult.getValue()

    // 4. 상태 체크
    if (!review.status.needsReview()) {
      if (review.status.isApproved()) {
        return Result.err(ReviewStateError.alreadyApproved())
      }
      if (review.status.isRejected()) {
        return Result.err(ReviewStateError.alreadyRejected())
      }
      return Result.err(ReviewStateError.cannotReject(review.status.label))
    }

    // 5. 거부 처리
    const rejectResult = review.reject(input.adminComment)
    if (rejectResult.isErr()) {
      return Result.err(rejectResult.getError())
    }

    // 6. 저장
    const updateResult = await this.reviewRepository.update(review)
    if (updateResult.isErr()) {
      return Result.err(updateResult.getError())
    }

    return Result.ok({
      reviewId: review.id.value,
      userId: review.userId.value,
      status: review.status.value,
    })
  }
}
