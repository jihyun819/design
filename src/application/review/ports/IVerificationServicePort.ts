/**
 * IVerificationServicePort
 *
 * 블로그 리뷰 검증 서비스 포트
 */

import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { TierCalculation, VerificationFailedError } from '@/domain/review'

/**
 * 검증 결과
 */
export interface VerificationResult {
  success: boolean
  tierCalculation?: TierCalculation
  extractedContent?: {
    title: string
    content: string
  }
  errorReason?: string
}

/**
 * 검증 서비스 포트
 */
export interface IVerificationServicePort {
  /**
   * 블로그 URL 검증
   */
  verifyBlogUrl(
    blogUrl: string
  ): Promise<Result<VerificationResult, VerificationFailedError | InfrastructureError>>

  /**
   * 비동기 검증 요청 (백그라운드 처리)
   */
  requestAsyncVerification(
    reviewId: string,
    blogUrl: string
  ): Promise<Result<void, InfrastructureError>>
}
