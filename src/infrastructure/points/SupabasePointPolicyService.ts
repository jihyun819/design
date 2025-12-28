/**
 * SupabasePointPolicyService
 *
 * IPointPolicyService 인터페이스 구현
 * - 포인트 정책 조회
 * - 일일/월간 한도 체크
 */

import { SupabaseClient } from '@supabase/supabase-js'
import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { TransactionTypeValue } from '@/domain/points'
import {
  IPointPolicyService,
  PointPolicy,
  ReviewRewardInfo,
  ReviewTierInfo,
} from '@/application/points/ports/IPointPolicyService'

/**
 * 기본 정책값
 */
const DEFAULT_POLICY: PointPolicy = {
  dailyLimit: 50000,
  monthlyLimit: 200000,
  minimumBalance: 0,
}

/**
 * 기본 리뷰 보상 정보
 */
const DEFAULT_REVIEW_REWARDS: ReviewRewardInfo = {
  internalReviewPoints: 500,
  blogReviewTiers: [
    { tierId: 'tier_a', tierName: 'A등급', points: 10000, description: '상세하고 완성도 높은 리뷰' },
    { tierId: 'tier_b', tierName: 'B등급', points: 7000, description: '적절한 분량의 리뷰' },
    { tierId: 'tier_c', tierName: 'C등급', points: 5000, description: '기본 요건 충족 리뷰' },
  ],
}

/**
 * Supabase Point Policy Service 구현
 */
export class SupabasePointPolicyService implements IPointPolicyService {
  private readonly settingsTable = 'admin_settings'
  private readonly transactionsTable = 'point_transactions'

  constructor(private readonly supabase: SupabaseClient) {}

  /**
   * 트랜잭션 유형별 포인트 정책 조회
   */
  async getPolicy(
    _transactionType: TransactionTypeValue
  ): Promise<Result<PointPolicy, InfrastructureError>> {
    // 현재는 모든 유형에 동일한 정책 적용
    const { data, error } = await this.supabase
      .from(this.settingsTable)
      .select('setting_value')
      .eq('setting_key', 'point_policy')
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data?.setting_value) {
      return Result.ok(DEFAULT_POLICY)
    }

    return Result.ok({
      dailyLimit: data.setting_value.daily_limit ?? DEFAULT_POLICY.dailyLimit,
      monthlyLimit: data.setting_value.monthly_limit ?? DEFAULT_POLICY.monthlyLimit,
      minimumBalance: data.setting_value.minimum_balance ?? DEFAULT_POLICY.minimumBalance,
    })
  }

  /**
   * 리뷰 보상 정보 조회
   */
  async getReviewRewards(): Promise<Result<ReviewRewardInfo, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.settingsTable)
      .select('setting_value')
      .eq('setting_key', 'blog_review_point_tiers')
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data?.setting_value?.tiers) {
      return Result.ok(DEFAULT_REVIEW_REWARDS)
    }

    const tiers: ReviewTierInfo[] = data.setting_value.tiers.map((tier: {
      id: string
      name: string
      points: number
      description?: string
    }) => ({
      tierId: tier.id,
      tierName: tier.name,
      points: tier.points,
      description: tier.description || '',
    }))

    return Result.ok({
      internalReviewPoints: data.setting_value.internal_review_points ?? DEFAULT_REVIEW_REWARDS.internalReviewPoints,
      blogReviewTiers: tiers,
    })
  }

  /**
   * 블로그 리뷰 등급에 따른 포인트 조회
   */
  async getBlogReviewPoints(tierId: string): Promise<Result<number, InfrastructureError>> {
    const rewardsResult = await this.getReviewRewards()
    if (rewardsResult.isErr()) {
      return Result.err(rewardsResult.getError())
    }

    const rewards = rewardsResult.getValue()
    const tier = rewards.blogReviewTiers.find((t) => t.tierId === tierId)

    if (!tier) {
      return Result.err(
        InfrastructureError.businessError(`등급을 찾을 수 없습니다: ${tierId}`)
      )
    }

    return Result.ok(tier.points)
  }

  /**
   * 내부 리뷰 포인트 조회
   */
  async getInternalReviewPoints(): Promise<Result<number, InfrastructureError>> {
    const rewardsResult = await this.getReviewRewards()
    if (rewardsResult.isErr()) {
      return Result.err(rewardsResult.getError())
    }

    return Result.ok(rewardsResult.getValue().internalReviewPoints)
  }

  /**
   * 사용자의 일일 적립 현황 조회
   */
  async getDailyEarnings(
    userId: string,
    date?: Date
  ): Promise<Result<number, InfrastructureError>> {
    const targetDate = date || new Date()
    const startOfDay = new Date(targetDate)
    startOfDay.setHours(0, 0, 0, 0)

    const endOfDay = new Date(targetDate)
    endOfDay.setHours(23, 59, 59, 999)

    const { data, error } = await this.supabase
      .from(this.transactionsTable)
      .select('amount')
      .eq('user_id', userId)
      .gt('amount', 0) // 적립만
      .gte('created_at', startOfDay.toISOString())
      .lte('created_at', endOfDay.toISOString())

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    const total = (data || []).reduce((sum, tx) => sum + tx.amount, 0)
    return Result.ok(total)
  }

  /**
   * 사용자의 월간 적립 현황 조회
   */
  async getMonthlyEarnings(
    userId: string,
    yearMonth?: string
  ): Promise<Result<number, InfrastructureError>> {
    const now = new Date()
    const [year, month] = yearMonth
      ? yearMonth.split('-').map(Number)
      : [now.getFullYear(), now.getMonth() + 1]

    const startOfMonth = new Date(year, month - 1, 1)
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999)

    const { data, error } = await this.supabase
      .from(this.transactionsTable)
      .select('amount')
      .eq('user_id', userId)
      .gt('amount', 0) // 적립만
      .gte('created_at', startOfMonth.toISOString())
      .lte('created_at', endOfMonth.toISOString())

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    const total = (data || []).reduce((sum, tx) => sum + tx.amount, 0)
    return Result.ok(total)
  }

  /**
   * 일일 한도 초과 여부 확인
   */
  async checkDailyLimit(
    userId: string,
    additionalAmount: number
  ): Promise<Result<{ allowed: boolean; remaining: number }, InfrastructureError>> {
    const policyResult = await this.getPolicy('admin_grant')
    if (policyResult.isErr()) {
      return Result.err(policyResult.getError())
    }
    const policy = policyResult.getValue()

    const earningsResult = await this.getDailyEarnings(userId)
    if (earningsResult.isErr()) {
      return Result.err(earningsResult.getError())
    }
    const currentEarnings = earningsResult.getValue()

    const remaining = policy.dailyLimit - currentEarnings
    const allowed = currentEarnings + additionalAmount <= policy.dailyLimit

    return Result.ok({ allowed, remaining })
  }

  /**
   * 월간 한도 초과 여부 확인
   */
  async checkMonthlyLimit(
    userId: string,
    additionalAmount: number
  ): Promise<Result<{ allowed: boolean; remaining: number }, InfrastructureError>> {
    const policyResult = await this.getPolicy('admin_grant')
    if (policyResult.isErr()) {
      return Result.err(policyResult.getError())
    }
    const policy = policyResult.getValue()

    const earningsResult = await this.getMonthlyEarnings(userId)
    if (earningsResult.isErr()) {
      return Result.err(earningsResult.getError())
    }
    const currentEarnings = earningsResult.getValue()

    const remaining = policy.monthlyLimit - currentEarnings
    const allowed = currentEarnings + additionalAmount <= policy.monthlyLimit

    return Result.ok({ allowed, remaining })
  }
}
