/**
 * SubmitExternalReviewUseCase
 *
 * 외부 리뷰 (블로그 리뷰) 제출 유스케이스
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors/DomainError'
import { UserId } from '@/domain/value-objects'
import {
  ExternalReview,
  BlogUrl,
  DuplicateReviewError,
  ReviewPermissionError,
} from '@/domain/review'
import { IExternalReviewRepository } from '../ports/IExternalReviewRepository'
import { IReportServicePort } from '../ports/IReportServicePort'
import { IVerificationServicePort, VerificationResult } from '../ports/IVerificationServicePort'

/**
 * 외부 리뷰 제출 입력
 */
export interface SubmitExternalReviewInput {
  userId: string
  reportId?: string
  blogUrl: string
}

/**
 * 외부 리뷰 제출 출력
 */
export interface SubmitExternalReviewOutput {
  reviewId: string
  status: string
  verificationResult?: VerificationResult
  message: string
}

/**
 * 외부 리뷰 제출 유스케이스
 */
export class SubmitExternalReviewUseCase {
  constructor(
    private readonly reviewRepository: IExternalReviewRepository,
    private readonly reportService: IReportServicePort,
    private readonly verificationService: IVerificationServicePort
  ) {}

  async execute(
    input: SubmitExternalReviewInput
  ): Promise<
    Result<
      SubmitExternalReviewOutput,
      ValidationError | DuplicateReviewError | ReviewPermissionError | DomainError
    >
  > {
    // 1. UserId 생성
    const userIdResult = UserId.create(input.userId)
    if (userIdResult.isErr()) {
      return Result.err(userIdResult.getError())
    }
    const userId = userIdResult.getValue()

    // 2. BlogUrl 생성 및 검증
    const blogUrlResult = BlogUrl.create(input.blogUrl)
    if (blogUrlResult.isErr()) {
      return Result.err(blogUrlResult.getError())
    }
    const blogUrl = blogUrlResult.getValue()

    // 3. 보고서 확인 (선택적)
    if (input.reportId) {
      const canReviewResult = await this.reportService.canReview(input.reportId, input.userId)
      if (canReviewResult.isErr()) {
        return Result.err(canReviewResult.getError())
      }
      if (!canReviewResult.getValue()) {
        return Result.err(ReviewPermissionError.reportNotCompleted())
      }
    }

    // 4. 중복 URL 확인
    const existingResult = await this.reviewRepository.findByBlogUrl(userId, input.blogUrl)
    if (existingResult.isErr()) {
      return Result.err(existingResult.getError())
    }
    if (existingResult.getValue() !== null) {
      return Result.err(DuplicateReviewError.forBlogUrl(input.blogUrl))
    }

    // 5. 리뷰 생성
    const reviewResult = ExternalReview.create({
      userId,
      reportId: input.reportId,
      blogUrl,
    })

    if (reviewResult.isErr()) {
      return Result.err(reviewResult.getError())
    }
    const review = reviewResult.getValue()

    // 6. 빠른 검증 시도 (10초 타임아웃)
    let verificationResult: VerificationResult | undefined
    let message = '리뷰가 등록되었습니다. 검증 진행 중입니다.'

    try {
      const verifyResult = await this.verificationService.verifyBlogUrl(input.blogUrl)

      if (verifyResult.isOk()) {
        verificationResult = verifyResult.getValue()

        if (verificationResult.success && verificationResult.tierCalculation) {
          // 검증 성공
          review.completeVerification(verificationResult.tierCalculation, {
            title: verificationResult.extractedContent?.title || '',
            content: verificationResult.extractedContent?.content || '',
          })
          message = '블로그 글이 검증되었습니다. 관리자 승인 후 포인트가 지급됩니다.'
        } else {
          // 수동 검토 필요
          review.requireManualReview(verificationResult.errorReason)
          message = '블로그 글 검증에 실패했습니다. 관리자가 수동으로 확인합니다.'
        }
      } else {
        // 검증 실패 - 수동 검토로 전환
        review.requireManualReview('자동 검증 실패')
        message = '자동 검증에 실패했습니다. 관리자가 확인합니다.'
      }
    } catch {
      // 타임아웃 등 - 비동기 검증으로 전환
      review.startVerification()
      await this.verificationService.requestAsyncVerification(review.id.value, input.blogUrl)
      message = '리뷰가 등록되었습니다. 백그라운드에서 검증이 진행됩니다.'
    }

    // 7. 저장
    const saveResult = await this.reviewRepository.save(review)
    if (saveResult.isErr()) {
      return Result.err(saveResult.getError())
    }

    return Result.ok({
      reviewId: review.id.value,
      status: review.status.value,
      verificationResult,
      message,
    })
  }
}
