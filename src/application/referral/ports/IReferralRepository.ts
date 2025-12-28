/**
 * IReferralRepository Port
 *
 * 레퍼럴 Repository 인터페이스
 */

import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { Referral, DiscountToken } from '@/domain/referral'
import { ReferralRewardsPolicy } from '@/types/referral'

export interface IReferralRepository {
  // ========== Referral ==========

  /**
   * 레퍼럴 저장
   */
  saveReferral(referral: Referral): Promise<Result<void, InfrastructureError>>

  /**
   * 레퍼럴 업데이트
   */
  updateReferral(referral: Referral): Promise<Result<void, InfrastructureError>>

  /**
   * ID로 레퍼럴 조회
   */
  findReferralById(id: string): Promise<Result<Referral | null, InfrastructureError>>

  /**
   * 코드로 레퍼럴 조회
   */
  findReferralByCode(code: string): Promise<Result<Referral | null, InfrastructureError>>

  /**
   * 사용자의 레퍼럴 코드 조회 (초대자로서)
   */
  findReferralByReferrer(userId: string): Promise<Result<Referral | null, InfrastructureError>>

  /**
   * 사용자의 레퍼럴 조회 (피초대자로서)
   */
  findReferralByReferee(userId: string): Promise<Result<Referral | null, InfrastructureError>>

  /**
   * 사용자의 모든 초대 내역 조회
   */
  findReferralsByReferrer(userId: string): Promise<Result<Referral[], InfrastructureError>>

  /**
   * 결제 ID로 레퍼럴 조회
   */
  findReferralByPaymentId(paymentId: string): Promise<Result<Referral | null, InfrastructureError>>

  // ========== Discount Token ==========

  /**
   * 할인 토큰 저장
   */
  saveDiscountToken(token: DiscountToken): Promise<Result<void, InfrastructureError>>

  /**
   * 할인 토큰 업데이트
   */
  updateDiscountToken(token: DiscountToken): Promise<Result<void, InfrastructureError>>

  /**
   * ID로 할인 토큰 조회
   */
  findDiscountTokenById(id: string): Promise<Result<DiscountToken | null, InfrastructureError>>

  /**
   * 사용자의 활성 할인 토큰 조회
   */
  findActiveDiscountToken(userId: string): Promise<Result<DiscountToken | null, InfrastructureError>>

  /**
   * 레퍼럴 ID로 할인 토큰 조회
   */
  findDiscountTokenByReferralId(referralId: string): Promise<Result<DiscountToken | null, InfrastructureError>>

  // ========== Settings ==========

  /**
   * 레퍼럴 정책 조회
   */
  getReferralPolicy(): Promise<Result<ReferralRewardsPolicy, InfrastructureError>>

  /**
   * 레퍼럴 정책 업데이트
   */
  updateReferralPolicy(policy: Partial<ReferralRewardsPolicy>): Promise<Result<void, InfrastructureError>>

  // ========== Stats ==========

  /**
   * 사용자 레퍼럴 통계 조회
   */
  getUserReferralStats(userId: string): Promise<Result<{
    totalReferrals: number
    completedReferrals: number
    pendingReferrals: number
    totalPointsEarned: number
  }, InfrastructureError>>
}
