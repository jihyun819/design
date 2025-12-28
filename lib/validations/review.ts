/**
 * Review Validation Schemas
 *
 * Zod schemas for runtime type validation of review-related API requests
 */

import { z } from 'zod'

// ============================================
// Internal Review Schemas
// ============================================

/**
 * 내부 리뷰 제출 스키마
 */
export const submitInternalReviewSchema = z.object({
  report_id: z.string().uuid('유효한 리포트 ID가 아닙니다'),
  rating: z.number().int().min(1, '평점은 1 이상이어야 합니다').max(5, '평점은 5 이하여야 합니다'),
  comment: z.string().min(10, '리뷰 내용을 10자 이상 작성해주세요').max(500, '리뷰 내용은 500자 이하여야 합니다'),
  is_public: z.boolean(),
})

export type SubmitInternalReviewInput = z.infer<typeof submitInternalReviewSchema>

/**
 * 내부 리뷰 공개 여부 토글 스키마
 */
export const toggleInternalReviewPublicSchema = z.object({
  review_id: z.string().uuid('유효한 리뷰 ID가 아닙니다'),
  is_public: z.boolean(),
})

export type ToggleInternalReviewPublicInput = z.infer<typeof toggleInternalReviewPublicSchema>

/**
 * 내부 리뷰 삭제 스키마
 */
export const deleteInternalReviewSchema = z.object({
  review_id: z.string().uuid('유효한 리뷰 ID가 아닙니다'),
  action: z.literal('delete'),
})

export type DeleteInternalReviewInput = z.infer<typeof deleteInternalReviewSchema>

// ============================================
// External Review Schemas
// ============================================

/**
 * 외부 리뷰 제출 스키마
 * report_id는 선택적 - 보고서 없이도 외부 리뷰 제출 가능
 */
export const submitExternalReviewSchema = z.object({
  report_id: z.string().uuid('유효한 리포트 ID가 아닙니다').optional().nullable(),
  blog_url: z.string().url('유효한 URL을 입력해주세요'),
})

export type SubmitExternalReviewInput = z.infer<typeof submitExternalReviewSchema>

/**
 * 외부 리뷰 승인/거부 스키마
 */
export const updateExternalReviewStatusSchema = z.object({
  status: z.enum(['approved', 'rejected'], {
    message: '상태는 approved 또는 rejected여야 합니다',
  }),
  admin_comment: z.string().max(500, '관리자 코멘트는 500자 이하여야 합니다').optional(),
  payback_amount: z.number().int().min(0, '페이백 금액은 0 이상이어야 합니다').optional(),
})

export type UpdateExternalReviewStatusInput = z.infer<typeof updateExternalReviewStatusSchema>
