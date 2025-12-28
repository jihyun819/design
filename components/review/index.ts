/**
 * 리뷰 컴포넌트 모듈 export
 */

// 기존 컴포넌트
export { ExistingReviewCard } from './ExistingReviewCard'
export { KeywordRulesGuide } from './KeywordRulesGuide'
export { ReviewStatusMessages } from './ReviewStatusMessages'
export { default as StarRating } from './StarRating'
export { default as ExternalReviewForm } from './ExternalReviewForm'
export { default as ReviewForm } from './ReviewForm'
export { default as ReviewList } from './ReviewList'

// 새로 추가된 컴포넌트
export { VerificationStatus } from './VerificationStatus'
export type { VerificationStatusProps, ReviewVerificationStatus } from './VerificationStatus'

export { VerificationFailureDetail } from './VerificationFailureDetail'
export type {
  VerificationFailureDetailProps,
  RuleCheckResult,
  KeywordFrequency,
  VerificationErrorType,
} from './VerificationFailureDetail'

export { ReviewGuideModal } from './ReviewGuideModal'
export type {
  ReviewGuideModalProps,
  KeywordRuleForGuide,
  TierInfo,
} from './ReviewGuideModal'

// 헬퍼 함수 및 타입
export {
  getTargetLabel,
  getConditionInfo,
  getStatusInfo,
} from './reviewHelpers'
export type {
  VerificationStatus as VerificationStatusType,
  KeywordRule,
  ExternalReview,
  ExternalReviewFormProps,
} from './reviewHelpers'
