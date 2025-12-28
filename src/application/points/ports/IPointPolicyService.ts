/**
 * IPointPolicyService
 *
 * 포인트 정책 서비스 포트
 * - 적립 한도, 보상 금액 등 정책 조회
 */

import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { TransactionTypeValue } from '@/domain/points'

/**
 * 리뷰 등급 정보
 */
export interface ReviewTierInfo {
  tierId: string // tier_a, tier_b, tier_c
  tierName: string
  points: number
  description: string
}

/**
 * 포인트 정책 정보
 */
export interface PointPolicy {
  dailyLimit: number
  monthlyLimit: number
  minimumBalance: number
}

/**
 * 리뷰 보상 정보
 */
export interface ReviewRewardInfo {
  internalReviewPoints: number
  blogReviewTiers: ReviewTierInfo[]
}

/**
 * 포인트 정책 서비스 인터페이스
 */
export interface IPointPolicyService {
  /**
   * 트랜잭션 유형별 포인트 정책 조회
   */
  getPolicy(transactionType: TransactionTypeValue): Promise<Result<PointPolicy, InfrastructureError>>

  /**
   * 리뷰 보상 정보 조회
   */
  getReviewRewards(): Promise<Result<ReviewRewardInfo, InfrastructureError>>

  /**
   * 블로그 리뷰 등급에 따른 포인트 조회
   */
  getBlogReviewPoints(tierId: string): Promise<Result<number, InfrastructureError>>

  /**
   * 내부 리뷰 포인트 조회
   */
  getInternalReviewPoints(): Promise<Result<number, InfrastructureError>>

  /**
   * 사용자의 일일 적립 현황 조회
   */
  getDailyEarnings(userId: string, date?: Date): Promise<Result<number, InfrastructureError>>

  /**
   * 사용자의 월간 적립 현황 조회
   */
  getMonthlyEarnings(userId: string, yearMonth?: string): Promise<Result<number, InfrastructureError>>

  /**
   * 일일 한도 초과 여부 확인
   */
  checkDailyLimit(
    userId: string,
    additionalAmount: number
  ): Promise<Result<{ allowed: boolean; remaining: number }, InfrastructureError>>

  /**
   * 월간 한도 초과 여부 확인
   */
  checkMonthlyLimit(
    userId: string,
    additionalAmount: number
  ): Promise<Result<{ allowed: boolean; remaining: number }, InfrastructureError>>
}
