/**
 * SubmitInternalReviewUseCase
 *
 * 내부 리뷰 작성 유스케이스
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors/DomainError'
import { UserId } from '@/domain/value-objects'
import {
  InternalReview,
  Rating,
  DuplicateReviewError,
  ReviewPermissionError,
} from '@/domain/review'
import { IInternalReviewRepository } from '../ports/IInternalReviewRepository'
import { IReportServicePort } from '../ports/IReportServicePort'

/**
 * 내부 리뷰 작성 입력
 */
export interface SubmitInternalReviewInput {
  userId: string
  reportId: string
  rating: number
  comment: string
  isPublic: boolean
}

/**
 * 내부 리뷰 작성 출력
 */
export interface SubmitInternalReviewOutput {
  reviewId: string
  rating: number
  isPublic: boolean
}

/**
 * 내부 리뷰 작성 유스케이스
 */
export class SubmitInternalReviewUseCase {
  constructor(
    private readonly reviewRepository: IInternalReviewRepository,
    private readonly reportService: IReportServicePort
  ) {}

  async execute(
    input: SubmitInternalReviewInput
  ): Promise<
    Result<
      SubmitInternalReviewOutput,
      ValidationError | DuplicateReviewError | ReviewPermissionError | DomainError
    >
  > {
    // 1. UserId 생성
    const userIdResult = UserId.create(input.userId)
    if (userIdResult.isErr()) {
      return Result.err(userIdResult.getError())
    }
    const userId = userIdResult.getValue()

    // 2. Rating 생성
    const ratingResult = Rating.create(input.rating)
    if (ratingResult.isErr()) {
      return Result.err(ratingResult.getError())
    }
    const rating = ratingResult.getValue()

    // 3. 보고서 존재 및 소유권 확인
    const canReviewResult = await this.reportService.canReview(input.reportId, input.userId)
    if (canReviewResult.isErr()) {
      return Result.err(canReviewResult.getError())
    }
    if (!canReviewResult.getValue()) {
      return Result.err(ReviewPermissionError.reportNotCompleted())
    }

    // 4. 중복 리뷰 확인
    const existsResult = await this.reviewRepository.existsByUserAndReport(userId, input.reportId)
    if (existsResult.isErr()) {
      return Result.err(existsResult.getError())
    }
    if (existsResult.getValue()) {
      return Result.err(DuplicateReviewError.forReport(input.reportId))
    }

    // 5. 리뷰 생성
    const reviewResult = InternalReview.create({
      userId,
      reportId: input.reportId,
      rating,
      comment: input.comment,
      isPublic: input.isPublic,
    })

    if (reviewResult.isErr()) {
      return Result.err(reviewResult.getError())
    }
    const review = reviewResult.getValue()

    // 6. 저장
    const saveResult = await this.reviewRepository.save(review)
    if (saveResult.isErr()) {
      return Result.err(saveResult.getError())
    }

    return Result.ok({
      reviewId: review.id.value,
      rating: review.rating.value,
      isPublic: review.isPublic,
    })
  }
}
