/**
 * 레퍼럴(친구 초대) 시스템 타입 정의
 */

// ============================================
// API Request/Response Types
// ============================================

/**
 * 레퍼럴 코드 생성/조회 응답
 */
export interface ReferralCodeResponse {
  code: string
  shareUrl: string
  stats: ReferralStats
}

/**
 * 레퍼럴 통계
 */
export interface ReferralStats {
  totalReferrals: number
  completedReferrals: number
  pendingReferrals: number
  totalPointsEarned: number
}

/**
 * 레퍼럴 코드 적용 요청
 */
export interface ApplyReferralCodeRequest {
  code: string
}

/**
 * 레퍼럴 코드 적용 응답
 */
export interface ApplyReferralCodeResponse {
  success: boolean
  discountAmount: number
  expiresAt: string
  message: string
}

/**
 * 사용 가능한 할인 토큰 응답
 */
export interface AvailableDiscountResponse {
  hasDiscount: boolean
  token?: {
    id: string
    discountAmount: number
    discountType: 'fixed' | 'percent'
    expiresAt: string
    remainingTime: string
    tokenType: string
    description: string | null
  }
}

/**
 * 레퍼럴 내역 아이템
 */
export interface ReferralHistoryItem {
  id: string
  refereeEmail: string | null
  refereeName: string | null
  status: 'pending' | 'active' | 'completed' | 'expired'
  pointsGranted: number
  createdAt: string
  completedAt: string | null
}

/**
 * 레퍼럴 내역 응답
 */
export interface ReferralHistoryResponse {
  referrals: ReferralHistoryItem[]
  stats: ReferralStats
}

// ============================================
// Admin Types
// ============================================

/**
 * 레퍼럴 보상 정책 (admin_settings)
 */
export interface ReferralRewardsPolicy {
  enabled: boolean
  inviterPoints: number        // 초대자에게 지급할 포인트 (기본 3000)
  inviteeDiscount: number      // 피초대자 할인 금액 (기본 3000)
  inviteeDiscountType: 'fixed' | 'percent'
  discountValidityHours: number  // 할인 유효 시간 (기본 24)
  maxReferralsPerUser: number    // 사용자당 최대 초대 수 (기본 100)
  requireFirstPurchase: boolean  // 첫 구매 필요 여부
}

/**
 * 레퍼럴 정책 업데이트 요청
 */
export interface UpdateReferralPolicyRequest {
  inviterPoints?: number
  inviteeDiscount?: number
  inviteeDiscountType?: 'fixed' | 'percent'
  discountValidityHours?: number
  maxReferralsPerUser?: number
  enabled?: boolean
}

// ============================================
// Database Row Types (Supabase)
// ============================================

export interface ReferralRow {
  id: string
  referrer_id: string
  referral_code: string
  referee_id: string | null
  status: 'pending' | 'active' | 'completed' | 'expired'
  inviter_points_granted: number
  inviter_point_tx_id: string | null
  first_purchase_id: string | null
  discount_amount_applied: number
  created_at: string
  activated_at: string | null
  completed_at: string | null
  expires_at: string | null
}

export interface DiscountTokenRow {
  id: string
  user_id: string
  referral_id: string | null
  token_type: 'referral' | 'promotion' | 'welcome' | 'event'
  discount_amount: number
  discount_type: 'fixed' | 'percent'
  min_purchase_amount: number
  is_used: boolean
  used_at: string | null
  used_payment_id: string | null
  expires_at: string
  description: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

// ============================================
// Component Props Types
// ============================================

/**
 * 레퍼럴 섹션 Props
 */
export interface ReferralSectionProps {
  className?: string
}

/**
 * 할인 배지 Props
 */
export interface DiscountBadgeProps {
  discountAmount: number
  expiresAt: string
  className?: string
}

/**
 * 초대 공유 모달 Props
 */
export interface ShareReferralModalProps {
  isOpen: boolean
  onClose: () => void
  referralCode: string
  shareUrl: string
}
