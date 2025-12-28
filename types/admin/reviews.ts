/**
 * Reviews Types
 *
 * 리뷰 관련 타입 (types/review.ts에서 re-export)
 */

// Review 타입들은 types/review.ts에서 import
export type {
  Review,
  ReviewWithUser,
  ExternalReview,
  ExternalReviewListItem,
  ExternalReviewWithVerification,
} from '../review'

// Admin 전용 폼 데이터
export interface ExternalReviewFormData {
  id: string
  status: 'approved' | 'rejected'
  admin_comment?: string
  payback_amount: number
}
