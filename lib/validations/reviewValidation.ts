/**
 * Review Validation Layer
 *
 * SOLID 원칙 적용:
 * - S (Single Responsibility): 검증 로직만 담당
 * - O (Open/Closed): 새로운 검증 규칙 추가 시 기존 코드 수정 불필요
 */

// ============================================
// Validation Result Type
// ============================================

export interface ValidationResult {
  isValid: boolean
  error?: string
}

// ============================================
// Internal Review Validation
// ============================================

/**
 * 별점 검증
 */
export function validateRating(rating: number): ValidationResult {
  if (rating === 0) {
    return {
      isValid: false,
      error: '별점을 선택해주세요.',
    }
  }

  if (rating < 1 || rating > 5) {
    return {
      isValid: false,
      error: '별점은 1점부터 5점까지 선택 가능합니다.',
    }
  }

  return { isValid: true }
}

/**
 * 리뷰 내용 검증
 */
export function validateComment(comment: string): ValidationResult {
  const trimmed = comment.trim()

  if (trimmed.length === 0) {
    return {
      isValid: false,
      error: '리뷰 내용을 입력해주세요.',
    }
  }

  if (trimmed.length < 10) {
    return {
      isValid: false,
      error: '리뷰 내용을 10자 이상 작성해주세요.',
    }
  }

  if (trimmed.length > 500) {
    return {
      isValid: false,
      error: '리뷰 내용은 500자를 초과할 수 없습니다.',
    }
  }

  return { isValid: true }
}

/**
 * 내부 리뷰 전체 검증
 */
export function validateInternalReview(params: {
  rating: number
  comment: string
}): ValidationResult {
  // 별점 검증
  const ratingValidation = validateRating(params.rating)
  if (!ratingValidation.isValid) {
    return ratingValidation
  }

  // 리뷰 내용 검증
  const commentValidation = validateComment(params.comment)
  if (!commentValidation.isValid) {
    return commentValidation
  }

  return { isValid: true }
}

// ============================================
// External Review Validation
// ============================================

/**
 * URL 형식 검증
 */
export function validateUrl(url: string): ValidationResult {
  const trimmed = url.trim()

  if (trimmed.length === 0) {
    return {
      isValid: false,
      error: '블로그 URL을 입력해주세요.',
    }
  }

  try {
    new URL(trimmed)
    return { isValid: true }
  } catch {
    return {
      isValid: false,
      error: '올바른 URL 형식이 아닙니다.',
    }
  }
}

/**
 * 허용된 블로그 플랫폼 검증
 */
export function validateBlogPlatform(url: string): ValidationResult {
  const validDomains = [
    'blog.naver.com',
    'tistory.com',
    'brunch.co.kr',
    'velog.io',
    'medium.com',
  ]

  try {
    const urlObj = new URL(url)
    const isValid = validDomains.some((domain) => urlObj.hostname.includes(domain))

    if (!isValid) {
      return {
        isValid: false,
        error: '유효한 블로그 URL을 입력해주세요. (네이버 블로그, 티스토리, 브런치, Velog, Medium 지원)',
      }
    }

    return { isValid: true }
  } catch {
    return {
      isValid: false,
      error: '올바른 URL 형식이 아닙니다.',
    }
  }
}

/**
 * 외부 리뷰 전체 검증
 */
export function validateExternalReview(params: { blog_url: string }): ValidationResult {
  // URL 형식 검증
  const urlValidation = validateUrl(params.blog_url)
  if (!urlValidation.isValid) {
    return urlValidation
  }

  // 플랫폼 검증
  const platformValidation = validateBlogPlatform(params.blog_url)
  if (!platformValidation.isValid) {
    return platformValidation
  }

  return { isValid: true }
}

// ============================================
// Admin Validation
// ============================================

/**
 * 관리자 코멘트 검증
 */
export function validateAdminComment(comment: string): ValidationResult {
  const trimmed = comment.trim()

  if (trimmed.length === 0) {
    return {
      isValid: false,
      error: '관리자 코멘트를 입력해주세요.',
    }
  }

  if (trimmed.length > 500) {
    return {
      isValid: false,
      error: '관리자 코멘트는 500자를 초과할 수 없습니다.',
    }
  }

  return { isValid: true }
}

/**
 * 페이백 금액 검증
 */
export function validatePaybackAmount(amount: number): ValidationResult {
  if (amount < 0) {
    return {
      isValid: false,
      error: '페이백 금액은 0원 이상이어야 합니다.',
    }
  }

  if (amount > 100000) {
    return {
      isValid: false,
      error: '페이백 금액은 100,000원을 초과할 수 없습니다.',
    }
  }

  return { isValid: true }
}
