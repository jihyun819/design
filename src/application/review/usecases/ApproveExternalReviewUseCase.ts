/**
 * ApproveExternalReviewUseCase
 *
 * 외부 리뷰 승인 유스케이스 (관리자용)
 * - 포인트 자동 지급 연동
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors/DomainError'
import {
  ExternalReview,
  ReviewId,
  ReviewNotFoundError,
  ReviewStateError,
} from '@/domain/review'
import { TransactionTypeValue } from '@/domain/points'
import { IExternalReviewRepository } from '../ports/IExternalReviewRepository'
import { GrantPointsUseCase, GrantPointsInput } from '@/application/points'

/**
 * 리뷰 승인 입력
 */
export interface ApproveExternalReviewInput {
  reviewId: string
  paybackAmount: number
  adminComment?: string
  adminId: string
}

/**
 * 리뷰 승인 출력
 */
export interface ApproveExternalReviewOutput {
  reviewId: string
  userId: string
  paybackAmount: number
  pointsAwarded: boolean
  transactionId?: string
}

/**
 * 외부 리뷰 승인 유스케이스
 */
export class ApproveExternalReviewUseCase {
  constructor(
    private readonly reviewRepository: IExternalReviewRepository,
    private readonly grantPointsUseCase: GrantPointsUseCase
  ) {}

  async execute(
    input: ApproveExternalReviewInput
  ): Promise<
    Result<
      ApproveExternalReviewOutput,
      ValidationError | ReviewNotFoundError | ReviewStateError | DomainError
    >
  > {
    // 1. ReviewId 생성
    const reviewIdResult = ReviewId.create(input.reviewId)
    if (reviewIdResult.isErr()) {
      return Result.err(reviewIdResult.getError())
    }
    const reviewId = reviewIdResult.getValue()

    // 2. 금액 검증
    if (input.paybackAmount <= 0) {
      return Result.err(ValidationError.invalidField('포인트 금액', '양수여야 합니다'))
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
      return Result.err(ReviewStateError.cannotApprove(review.status.label))
    }

    // 5. 승인 처리
    const approveResult = review.approve(input.paybackAmount, input.adminComment)
    if (approveResult.isErr()) {
      return Result.err(approveResult.getError())
    }

    // 6. 저장
    const updateResult = await this.reviewRepository.update(review)
    if (updateResult.isErr()) {
      return Result.err(updateResult.getError())
    }

    // 7. 포인트 지급
    let pointsAwarded = false
    let transactionId: string | undefined

    if (review.canAwardPoints()) {
      const grantInput: GrantPointsInput = {
        userId: review.userId.value,
        amount: input.paybackAmount,
        transactionType: TransactionTypeValue.BLOG_REVIEW,
        referenceType: 'external_review',
        referenceId: review.id.value,
        description: `블로그 리뷰 보상 (${review.tierCalculation?.tierId || 'manual'})`,
        metadata: {
          blogUrl: review.blogUrl.value,
          tierId: review.tierCalculation?.tierId,
          tierScore: review.tierCalculation?.tierScore,
          adminId: input.adminId,
        },
      }

      const grantResult = await this.grantPointsUseCase.execute(grantInput)

      if (grantResult.isOk()) {
        pointsAwarded = true
        transactionId = grantResult.getValue().transactionId
        review.markPointsPaid()
        await this.reviewRepository.update(review)
      }
    }

    return Result.ok({
      reviewId: review.id.value,
      userId: review.userId.value,
      paybackAmount: input.paybackAmount,
      pointsAwarded,
      transactionId,
    })
  }
}
