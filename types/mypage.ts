/**
 * Mypage Types
 *
 * 마이페이지 관련 타입 정의
 */

import type { ExternalReview, Review } from './review'
import type { GiftiExchange, PointTransaction } from './point'

// ============================================
// 사용자 프로필 관련 타입
// ============================================

/**
 * 사용자 프로필 (마이페이지 메인)
 */
export interface UserProfile {
  id: string
  name: string
  email: string | null
  provider: string | null
  providerName: string
  createdAt: string | null
}

// ============================================
// 내 리뷰 관련 타입
// ============================================

/**
 * 내부 리뷰 상태
 */
export type InternalReviewStatus = 'active' | 'hidden'

/**
 * 외부 리뷰 상태 (표시용)
 */
export type ExternalReviewDisplayStatus = 'pending' | 'approved' | 'rejected'

/**
 * 내 리뷰 아이템 (내부 리뷰)
 */
export interface MyInternalReview {
  id: string
  type: 'internal'
  rating: number
  comment: string | null
  isPublic: boolean
  createdAt: string
  reportName?: string
}

/**
 * 내 리뷰 아이템 (외부 리뷰)
 */
export interface MyExternalReview {
  id: string
  type: 'external'
  blogUrl: string
  titleExtracted?: string | null
  status: ExternalReviewDisplayStatus
  tierId?: string | null
  tierName?: string | null
  tierScore?: number | null
  pointsEarned?: number | null
  adminComment?: string | null
  createdAt: string
  verifiedAt?: string | null
}

/**
 * 보고서별 리뷰 현황
 */
export interface ReportReviewStatus {
  reportId: string
  reportName: string
  productName: string
  purchasedAt: string
  internalReview: {
    hasReview: boolean
    reviewId?: string
    rating?: number
  }
  externalReview: {
    hasReview: boolean
    reviewId?: string
    status?: ExternalReviewDisplayStatus
    pointsEarned?: number | null
  }
}

/**
 * 내 리뷰 목록 응답
 */
export interface MyReviewsResponse {
  success: boolean
  internalReviews: MyInternalReview[]
  externalReviews: MyExternalReview[]
  reportReviewStatuses: ReportReviewStatus[]
  stats: {
    totalInternal: number
    totalExternal: number
    totalPointsEarned: number
    pendingCount: number
    approvedCount: number
    rejectedCount: number
  }
  error?: string
}

// ============================================
// 내 설정 관련 타입
// ============================================

/**
 * 알림 설정
 */
export interface NotificationSettings {
  smsEnabled: boolean
  kakaoEnabled: boolean
}

/**
 * 사용자 설정
 */
export interface UserSettings {
  name: string
  email: string | null
  phone: string | null
  provider: string
  providerName: string
  notifications: NotificationSettings
  createdAt: string | null
}

/**
 * 설정 응답
 */
export interface UserSettingsResponse {
  success: boolean
  settings?: UserSettings
  error?: string
}

/**
 * 설정 업데이트 요청
 */
export interface UpdateSettingsRequest {
  phone?: string
  notifications?: Partial<NotificationSettings>
}

/**
 * 설정 업데이트 응답
 */
export interface UpdateSettingsResponse {
  success: boolean
  message?: string
  error?: string
}

// ============================================
// 기프티콘 내역 관련 타입
// ============================================

/**
 * 내 기프티콘 교환 내역
 */
export interface MyGiftiExchange {
  id: string
  goodsCode: string
  goodsName: string
  pointCost: number
  phoneNumber: string
  status: 'pending' | 'completed' | 'failed'
  completedAt: string | null
  createdAt: string
  errorMessage?: string | null
}

/**
 * 기프티콘 내역 응답
 */
export interface MyGiftconsResponse {
  success: boolean
  exchanges: MyGiftiExchange[]
  stats: {
    totalExchanges: number
    completedCount: number
    failedCount: number
    totalPointsUsed: number
  }
  error?: string
}

// ============================================
// 등급 관련 타입
// ============================================

/**
 * 블로그 리뷰 등급 정보
 */
export interface ReviewTier {
  id: string
  name: string
  points: number
  description: string
  minScore: number
}

/**
 * 등급별 표시 정보
 */
export const TIER_DISPLAY: Record<string, { label: string; color: string; bgColor: string }> = {
  tier_a: { label: 'A등급', color: 'text-yellow-500', bgColor: 'bg-yellow-500/10' },
  tier_b: { label: 'B등급', color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
  tier_c: { label: 'C등급', color: 'text-green-500', bgColor: 'bg-green-500/10' },
}

/**
 * 리뷰 상태별 표시 정보
 */
export const REVIEW_STATUS_DISPLAY: Record<ExternalReviewDisplayStatus, { label: string; color: string; bgColor: string }> = {
  pending: { label: '심사중', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
  approved: { label: '승인', color: 'text-green-600', bgColor: 'bg-green-100' },
  rejected: { label: '거절', color: 'text-red-600', bgColor: 'bg-red-100' },
}
