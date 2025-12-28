/**
 * SupabaseReferralRepository
 *
 * IReferralRepository 인터페이스 구현
 * - 레퍼럴 CRUD
 * - 할인 토큰 CRUD
 * - 정책 조회/업데이트
 */

import { SupabaseClient } from '@supabase/supabase-js'
import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { Referral, DiscountToken, ReferralRow, DiscountTokenRow } from '@/domain/referral'
import { IReferralRepository } from '@/application/referral/ports'
import { ReferralRewardsPolicy } from '@/types/referral'

const DEFAULT_POLICY: ReferralRewardsPolicy = {
  enabled: true,
  inviterPoints: 3000,
  inviteeDiscount: 3000,
  inviteeDiscountType: 'fixed',
  discountValidityHours: 24,
  maxReferralsPerUser: 100,
  requireFirstPurchase: true,
}

export class SupabaseReferralRepository implements IReferralRepository {
  private readonly referralsTable = 'referrals'
  private readonly tokensTable = 'discount_tokens'
  private readonly settingsTable = 'admin_settings'

  constructor(private readonly supabase: SupabaseClient) {}

  // ========== Referral ==========

  async saveReferral(referral: Referral): Promise<Result<void, InfrastructureError>> {
    const row = referral.toPersistence()

    const { error } = await this.supabase
      .from(this.referralsTable)
      .insert(row)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  async updateReferral(referral: Referral): Promise<Result<void, InfrastructureError>> {
    const row = referral.toPersistence()

    const { error } = await this.supabase
      .from(this.referralsTable)
      .update({
        referee_id: row.referee_id,
        status: row.status,
        inviter_points_granted: row.inviter_points_granted,
        inviter_point_tx_id: row.inviter_point_tx_id,
        first_purchase_id: row.first_purchase_id,
        discount_amount_applied: row.discount_amount_applied,
        activated_at: row.activated_at,
        completed_at: row.completed_at,
        expires_at: row.expires_at,
      })
      .eq('id', row.id)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  async findReferralById(id: string): Promise<Result<Referral | null, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.referralsTable)
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.ok(null)
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(Referral.fromPersistence(data as ReferralRow))
  }

  async findReferralByCode(code: string): Promise<Result<Referral | null, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.referralsTable)
      .select('*')
      .eq('referral_code', code.toUpperCase())
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.ok(null)
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(Referral.fromPersistence(data as ReferralRow))
  }

  async findReferralByReferrer(userId: string): Promise<Result<Referral | null, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.referralsTable)
      .select('*')
      .eq('referrer_id', userId)
      .limit(1)
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data) {
      return Result.ok(null)
    }

    return Result.ok(Referral.fromPersistence(data as ReferralRow))
  }

  async findReferralByReferee(userId: string): Promise<Result<Referral | null, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.referralsTable)
      .select('*')
      .eq('referee_id', userId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.ok(null)
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(Referral.fromPersistence(data as ReferralRow))
  }

  async findReferralsByReferrer(userId: string): Promise<Result<Referral[], InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.referralsTable)
      .select('*')
      .eq('referrer_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    const referrals = (data as ReferralRow[]).map(row => Referral.fromPersistence(row))
    return Result.ok(referrals)
  }

  async findReferralByPaymentId(paymentId: string): Promise<Result<Referral | null, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.referralsTable)
      .select('*')
      .eq('first_purchase_id', paymentId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.ok(null)
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(Referral.fromPersistence(data as ReferralRow))
  }

  // ========== Discount Token ==========

  async saveDiscountToken(token: DiscountToken): Promise<Result<void, InfrastructureError>> {
    const row = token.toPersistence()

    const { error } = await this.supabase
      .from(this.tokensTable)
      .insert(row)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  async updateDiscountToken(token: DiscountToken): Promise<Result<void, InfrastructureError>> {
    const row = token.toPersistence()

    const { error } = await this.supabase
      .from(this.tokensTable)
      .update({
        is_used: row.is_used,
        used_at: row.used_at,
        used_payment_id: row.used_payment_id,
      })
      .eq('id', row.id)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  async findDiscountTokenById(id: string): Promise<Result<DiscountToken | null, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tokensTable)
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.ok(null)
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(DiscountToken.fromPersistence(data as DiscountTokenRow))
  }

  async findActiveDiscountToken(userId: string): Promise<Result<DiscountToken | null, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tokensTable)
      .select('*')
      .eq('user_id', userId)
      .eq('is_used', false)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data) {
      return Result.ok(null)
    }

    return Result.ok(DiscountToken.fromPersistence(data as DiscountTokenRow))
  }

  async findDiscountTokenByReferralId(referralId: string): Promise<Result<DiscountToken | null, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tokensTable)
      .select('*')
      .eq('referral_id', referralId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.ok(null)
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(DiscountToken.fromPersistence(data as DiscountTokenRow))
  }

  // ========== Settings ==========

  async getReferralPolicy(): Promise<Result<ReferralRewardsPolicy, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.settingsTable)
      .select('setting_value')
      .eq('setting_key', 'referral_rewards')
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.ok(DEFAULT_POLICY)
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    const value = data.setting_value as Record<string, unknown>

    return Result.ok({
      enabled: value.enabled as boolean ?? DEFAULT_POLICY.enabled,
      inviterPoints: value.inviter_points as number ?? DEFAULT_POLICY.inviterPoints,
      inviteeDiscount: value.invitee_discount as number ?? DEFAULT_POLICY.inviteeDiscount,
      inviteeDiscountType: (value.invitee_discount_type as 'fixed' | 'percent') ?? DEFAULT_POLICY.inviteeDiscountType,
      discountValidityHours: value.discount_validity_hours as number ?? DEFAULT_POLICY.discountValidityHours,
      maxReferralsPerUser: value.max_referrals_per_user as number ?? DEFAULT_POLICY.maxReferralsPerUser,
      requireFirstPurchase: value.require_first_purchase as boolean ?? DEFAULT_POLICY.requireFirstPurchase,
    })
  }

  async updateReferralPolicy(policy: Partial<ReferralRewardsPolicy>): Promise<Result<void, InfrastructureError>> {
    // 기존 정책 조회
    const currentResult = await this.getReferralPolicy()
    if (currentResult.isErr()) {
      return Result.err(currentResult.getError())
    }

    const current = currentResult.getValue()
    const merged = { ...current, ...policy }

    const settingValue = {
      enabled: merged.enabled,
      inviter_points: merged.inviterPoints,
      invitee_discount: merged.inviteeDiscount,
      invitee_discount_type: merged.inviteeDiscountType,
      discount_validity_hours: merged.discountValidityHours,
      max_referrals_per_user: merged.maxReferralsPerUser,
      require_first_purchase: merged.requireFirstPurchase,
    }

    const { error } = await this.supabase
      .from(this.settingsTable)
      .upsert({
        setting_key: 'referral_rewards',
        setting_value: settingValue,
        description: '친구 초대 보상 정책',
        updated_at: new Date().toISOString(),
      })

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  // ========== Stats ==========

  async getUserReferralStats(userId: string): Promise<Result<{
    totalReferrals: number
    completedReferrals: number
    pendingReferrals: number
    totalPointsEarned: number
  }, InfrastructureError>> {
    // RPC 함수 호출
    const { data, error } = await this.supabase
      .rpc('get_user_referral_stats', { p_user_id: userId })

    if (error) {
      // RPC가 없으면 직접 쿼리
      return this.getUserReferralStatsFallback(userId)
    }

    const stats = data?.[0] ?? {
      total_referrals: 0,
      completed_referrals: 0,
      pending_referrals: 0,
      total_points_earned: 0,
    }

    return Result.ok({
      totalReferrals: stats.total_referrals,
      completedReferrals: stats.completed_referrals,
      pendingReferrals: stats.pending_referrals,
      totalPointsEarned: stats.total_points_earned,
    })
  }

  private async getUserReferralStatsFallback(userId: string): Promise<Result<{
    totalReferrals: number
    completedReferrals: number
    pendingReferrals: number
    totalPointsEarned: number
  }, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.referralsTable)
      .select('status, inviter_points_granted')
      .eq('referrer_id', userId)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    const referrals = data as { status: string; inviter_points_granted: number }[]

    return Result.ok({
      totalReferrals: referrals.length,
      completedReferrals: referrals.filter(r => r.status === 'completed').length,
      pendingReferrals: referrals.filter(r => r.status === 'pending' || r.status === 'active').length,
      totalPointsEarned: referrals.reduce((sum, r) => sum + r.inviter_points_granted, 0),
    })
  }
}
