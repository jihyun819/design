/**
 * Point System Types
 *
 * 포인트 시스템 관련 타입
 */

// 포인트 트랜잭션 유형
export type PointTransactionType =
  | 'blog_review'      // 블로그 리뷰 승인
  | 'internal_review'  // 내부 리뷰 작성
  | 'referral'         // 친구 초대
  | 'admin_grant'      // 관리자 직접 지급
  | 'gifti_exchange'   // 기프티콘 교환 (차감)
  | 'adjustment'       // 조정 (환불, 보정 등)

// 포인트 트랜잭션
export interface PointTransaction {
  id: string
  user_id: string
  amount: number
  balance_after: number
  transaction_type: PointTransactionType
  reference_type?: string
  reference_id?: string
  description: string
  metadata?: Record<string, any>
  created_at: string
}

// 포인트 등급 (블로그 리뷰)
export interface PointTier {
  id: string
  name: string
  points: number
  description: string
  min_score: number
}

// 블로그 리뷰 포인트 등급 정책
export interface BlogReviewPointTiers {
  tiers: PointTier[]
}

// 내부 리뷰 포인트 정책
export interface InternalReviewPoints {
  points: number
  enabled: boolean
}

// 레퍼럴 보상 정책
export interface ReferralRewards {
  inviter_points: number
  invitee_discount_type: 'percentage' | 'fixed_amount'
  invitee_discount_value: number
  enabled: boolean
  require_purchase: boolean
}

// 보안 정책
export interface SecurityPolicies {
  max_points_per_day: number
  max_exchanges_per_day: number
  max_reviews_per_week: number
  suspicious_threshold: {
    points_per_hour: number
    exchanges_per_hour: number
  }
  auto_block_on_critical: boolean
}

// 기프티콘 교환
export interface GiftiExchange {
  id: string
  user_id: string
  point_transaction_id?: string
  goods_code: string
  goods_name: string
  point_cost: number
  phone_number: string
  status: 'pending' | 'completed' | 'failed'
  giftishow_response?: Record<string, any>
  error_message?: string
  completed_at?: string
  created_at: string
}

// 기프티콘 상품 정보 (기프티쇼 API)
export interface GiftiProduct {
  goodsNo: number
  goodsCode: string
  goodsImgB: string
  goodsComName: string
  goodsName: string
  salePrice: number
}

// 차단된 사용자
export interface BlockedUser {
  id: string
  user_id?: string
  phone_number?: string
  block_type: 'permanent' | 'temporary' | 'suspicious'
  block_reason: string
  blocked_by?: string
  blocked_at: string
  unblock_at?: string
  notes?: string
  created_at: string
}

// 의심 활동
export interface SuspiciousActivity {
  id: string
  user_id?: string
  activity_type: 
    | 'rapid_point_accumulation'
    | 'rapid_exchanges'
    | 'unusual_pattern'
    | 'multiple_reviews_same_ip'
    | 'fake_referrals'
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  metadata?: Record<string, any>
  status: 'pending' | 'reviewed' | 'confirmed' | 'resolved'
  reviewed_by?: string
  reviewed_at?: string
  action_taken?: string
  created_at: string
}

// 포인트 적립 요청
export interface GrantPointsRequest {
  user_id: string
  amount: number
  transaction_type: PointTransactionType
  reference_type?: string
  reference_id?: string
  description: string
  metadata?: Record<string, any>
}

// 포인트 사용 요청 (기프티콘 교환)
export interface UsePointsRequest {
  user_id: string
  amount: number
  goods_code: string
  goods_name: string
  phone_number: string
}

// 보안 체크 결과
export interface SecurityCheckResult {
  blocked: boolean
  suspicious: boolean
  severity?: 'low' | 'medium' | 'high' | 'critical'
  reason?: string
  description?: string
}

// API 응답 타입
export interface PointBalanceResponse {
  success: boolean
  balance: number
  error?: string
}

export interface PointHistoryResponse {
  success: boolean
  transactions: PointTransaction[]
  total_count?: number
  error?: string
}

export interface GrantPointsResponse {
  success: boolean
  transaction?: PointTransaction
  new_balance?: number
  error?: string
}

export interface ExchangeGiftiResponse {
  success: boolean
  exchange?: GiftiExchange
  new_balance?: number
  error?: string
}

