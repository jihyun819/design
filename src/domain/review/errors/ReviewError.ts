/**
 * Review Domain Errors
 *
 * 리뷰 도메인 전용 에러 클래스
 */

import { BusinessRuleError, NotFoundError } from '@/domain/errors/DomainError'

/**
 * 리뷰 미발견 에러
 */
export class ReviewNotFoundError extends NotFoundError {
  override readonly code = 'REVIEW_NOT_FOUND'

  constructor(reviewId: string) {
    super(`리뷰를 찾을 수 없습니다: ${reviewId}`, 'Review', reviewId)
  }

  static byId(id: string): ReviewNotFoundError {
    return new ReviewNotFoundError(id)
  }
}

/**
 * 중복 리뷰 에러
 */
export class DuplicateReviewError extends BusinessRuleError {
  override readonly code = 'DUPLICATE_REVIEW'

  constructor(
    public readonly reviewType: 'internal' | 'external',
    public readonly reason: string
  ) {
    super(reason)
  }

  static forReport(reportId: string): DuplicateReviewError {
    return new DuplicateReviewError('internal', `이미 해당 보고서에 리뷰를 작성하셨습니다`)
  }

  static forBlogUrl(blogUrl: string): DuplicateReviewError {
    return new DuplicateReviewError('external', `이미 등록된 블로그 URL입니다`)
  }
}

/**
 * 리뷰 권한 에러
 */
export class ReviewPermissionError extends BusinessRuleError {
  override readonly code = 'REVIEW_PERMISSION_DENIED'

  static notOwner(): ReviewPermissionError {
    return new ReviewPermissionError('본인의 리뷰만 수정할 수 있습니다')
  }

  static cannotReviewOwnReport(): ReviewPermissionError {
    return new ReviewPermissionError('자신의 보고서에는 리뷰를 작성할 수 없습니다')
  }

  static reportNotCompleted(): ReviewPermissionError {
    return new ReviewPermissionError('완료된 보고서에만 리뷰를 작성할 수 있습니다')
  }

  static reportNotOwned(): ReviewPermissionError {
    return new ReviewPermissionError('본인의 보고서에만 리뷰를 작성할 수 있습니다')
  }
}

/**
 * 검증 실패 에러
 */
export class VerificationFailedError extends BusinessRuleError {
  override readonly code = 'VERIFICATION_FAILED'

  constructor(
    message: string,
    public readonly reason: string
  ) {
    super(message)
  }

  static keywordNotFound(): VerificationFailedError {
    return new VerificationFailedError(
      '필수 키워드가 블로그 글에서 발견되지 않았습니다',
      'KEYWORD_NOT_FOUND'
    )
  }

  static contentTooShort(): VerificationFailedError {
    return new VerificationFailedError('블로그 글의 내용이 너무 짧습니다', 'CONTENT_TOO_SHORT')
  }

  static blogNotAccessible(): VerificationFailedError {
    return new VerificationFailedError(
      '블로그 글에 접근할 수 없습니다. URL을 확인해주세요',
      'BLOG_NOT_ACCESSIBLE'
    )
  }

  static invalidBlogFormat(): VerificationFailedError {
    return new VerificationFailedError(
      '블로그 형식이 올바르지 않습니다',
      'INVALID_BLOG_FORMAT'
    )
  }
}

/**
 * 상태 전이 에러
 */
export class ReviewStateError extends BusinessRuleError {
  override readonly code = 'REVIEW_STATE_ERROR'

  static alreadyApproved(): ReviewStateError {
    return new ReviewStateError('이미 승인된 리뷰입니다')
  }

  static alreadyRejected(): ReviewStateError {
    return new ReviewStateError('이미 거부된 리뷰입니다')
  }

  static cannotApprove(currentStatus: string): ReviewStateError {
    return new ReviewStateError(`현재 상태(${currentStatus})에서는 승인할 수 없습니다`)
  }

  static cannotReject(currentStatus: string): ReviewStateError {
    return new ReviewStateError(`현재 상태(${currentStatus})에서는 거부할 수 없습니다`)
  }
}
