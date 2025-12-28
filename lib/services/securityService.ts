/**
 * Security Service
 *
 * 포인트 시스템 보안 체크 및 모니터링
 */

import { createServiceRoleClient } from '@/lib/supabase/storage'
import type { SecurityCheckResult, SecurityPolicies } from '@/types/point'

/**
 * 포인트 지급 전 보안 체크
 */
export async function performSecurityCheck(
  userId: string,
  points: number
): Promise<SecurityCheckResult> {
  const supabase = await createServiceRoleClient()

  try {
    // 1. 블랙리스트 확인
    const { data: blocked } = await supabase
      .from('blocked_users')
      .select('*')
      .eq('user_id', userId)
      .in('block_type', ['permanent', 'temporary'])
      .maybeSingle()

    if (blocked) {
      if (blocked.block_type === 'temporary' && blocked.unblock_at) {
        if (new Date(blocked.unblock_at) > new Date()) {
          return {
            blocked: true,
            suspicious: false,
            reason: 'temporary_block',
            description: `임시 차단 (해제: ${blocked.unblock_at})`,
          }
        }
      } else {
        return {
          blocked: true,
          suspicious: false,
          reason: 'permanent_block',
          description: blocked.block_reason,
        }
      }
    }

    // 2. 보안 정책 조회
    const { data: policyData } = await supabase
      .from('admin_settings')
      .select('setting_value')
      .eq('setting_key', 'security_policies')
      .maybeSingle()

    const policy: SecurityPolicies = policyData?.setting_value || {
      max_points_per_day: 20000,
      max_exchanges_per_day: 5,
      max_reviews_per_week: 3,
      suspicious_threshold: {
        points_per_hour: 10000,
        exchanges_per_hour: 3,
      },
      auto_block_on_critical: true,
    }

    // 3. 일일 포인트 한도 확인
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const { data: todayTransactions } = await supabase
      .from('point_transactions')
      .select('amount')
      .eq('user_id', userId)
      .gte('created_at', todayStart.toISOString())
      .gt('amount', 0) // 적립만

    const todayTotal = (todayTransactions || []).reduce((sum, t) => sum + t.amount, 0)

    if (todayTotal + points > policy.max_points_per_day) {
      return {
        blocked: true,
        suspicious: false,
        reason: 'daily_limit_exceeded',
        description: `일일 포인트 적립 한도 초과 (${todayTotal + points}/${policy.max_points_per_day})`,
      }
    }

    // 4. 수초 내 반복 요청 탐지 (빠른 자동 공격 감지)
    const thirtySecondsAgo = new Date(Date.now() - 30 * 1000)

    const { count: rapidCount } = await supabase
      .from('point_transactions')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', thirtySecondsAgo.toISOString())
      .gt('amount', 0)

    // 30초 내 3회 이상 포인트 적립 시도 = 자동 공격 의심
    if ((rapidCount || 0) >= 3) {
      // 의심 활동 기록
      await logSuspiciousActivity(
        userId,
        'rapid_point_accumulation',
        'critical',
        `30초 내 ${(rapidCount || 0) + 1}회 포인트 적립 시도 (자동 공격 의심)`,
        { rapid_count: (rapidCount || 0) + 1, window_seconds: 30, points_attempted: points }
      )

      // 자동 차단 정책이 활성화되어 있으면 차단
      if (policy.auto_block_on_critical) {
        await autoBlockUser(userId, 'rapid_point_accumulation', `30초 내 ${(rapidCount || 0) + 1}회 포인트 적립 시도`)
        return {
          blocked: true,
          suspicious: false,
          reason: 'auto_blocked',
          description: '비정상적인 빠른 요청으로 자동 차단되었습니다',
        }
      }

      return {
        blocked: false,
        suspicious: true,
        severity: 'critical',
        description: `30초 내 과도한 포인트 적립 시도 (${(rapidCount || 0) + 1}회)`,
      }
    }

    // 5. 시간당 포인트 적립 패턴 확인 (의심 행위)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)

    const { data: recentTransactions } = await supabase
      .from('point_transactions')
      .select('amount')
      .eq('user_id', userId)
      .gte('created_at', oneHourAgo.toISOString())
      .gt('amount', 0)

    const hourlyTotal = (recentTransactions || []).reduce((sum, t) => sum + t.amount, 0)
    const threshold = policy.suspicious_threshold.points_per_hour

    if (hourlyTotal + points > threshold) {
      const severity = hourlyTotal + points > threshold * 2 ? 'high' : 'medium'

      // 의심 활동 기록
      await logSuspiciousActivity(
        userId,
        'rapid_point_accumulation',
        severity,
        `1시간 내 과도한 포인트 적립 (${hourlyTotal + points}/${threshold})`,
        { hourly_total: hourlyTotal, points_attempted: points, threshold }
      )

      return {
        blocked: false,
        suspicious: true,
        severity,
        description: `1시간 내 과도한 포인트 적립 (${hourlyTotal + points}/${threshold})`,
      }
    }

    return { blocked: false, suspicious: false }
  } catch (error) {
    console.error('Security check error:', error)
    // 에러 발생 시 안전하게 차단
    return {
      blocked: true,
      suspicious: false,
      reason: 'security_check_error',
      description: '보안 체크 중 오류 발생',
    }
  }
}

/**
 * 기프티콘 교환 전 보안 체크
 */
export async function performExchangeSecurityCheck(
  userId: string,
  phoneNumber: string,
  pointCost: number
): Promise<SecurityCheckResult> {
  const supabase = await createServiceRoleClient()

  try {
    // 1. 전화번호 블랙리스트 확인
    const { data: phoneBlocked } = await supabase
      .from('blocked_users')
      .select('*')
      .eq('phone_number', phoneNumber)
      .in('block_type', ['permanent', 'temporary'])
      .maybeSingle()

    if (phoneBlocked) {
      return {
        blocked: true,
        suspicious: false,
        reason: 'phone_blacklisted',
        description: `차단된 전화번호: ${phoneBlocked.block_reason}`,
      }
    }

    // 2. 사용자 차단 확인
    const userCheck = await performSecurityCheck(userId, 0)
    if (userCheck.blocked) {
      return userCheck
    }

    // 3. 보안 정책 조회
    const { data: policyData } = await supabase
      .from('admin_settings')
      .select('setting_value')
      .eq('setting_key', 'security_policies')
      .maybeSingle()

    const policy: SecurityPolicies = policyData?.setting_value || {
      max_points_per_day: 20000,
      max_exchanges_per_day: 5,
      max_reviews_per_week: 3,
      suspicious_threshold: {
        points_per_hour: 10000,
        exchanges_per_hour: 3,
      },
      auto_block_on_critical: true,
    }

    // 4. 일일 교환 횟수 확인
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const { count } = await supabase
      .from('gifti_exchanges')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', todayStart.toISOString())

    const maxExchanges = policy.max_exchanges_per_day

    if ((count || 0) >= maxExchanges) {
      return {
        blocked: true,
        suspicious: false,
        reason: 'daily_exchange_limit',
        description: `일일 교환 횟수 초과 (${count}/${maxExchanges})`,
      }
    }

    // 5. 수초 내 반복 교환 탐지 (빠른 자동 공격 감지)
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000)

    const { count: rapidExchangeCount } = await supabase
      .from('gifti_exchanges')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', oneMinuteAgo.toISOString())

    // 1분 내 2회 이상 기프티콘 교환 시도 = 자동 공격 의심
    if ((rapidExchangeCount || 0) >= 2) {
      // 의심 활동 기록
      await logSuspiciousActivity(
        userId,
        'rapid_exchanges',
        'critical',
        `1분 내 ${(rapidExchangeCount || 0) + 1}회 기프티콘 교환 시도 (자동 공격 의심)`,
        {
          rapid_count: (rapidExchangeCount || 0) + 1,
          window_seconds: 60,
          phone_number: phoneNumber,
          point_cost: pointCost
        }
      )

      // 자동 차단 정책이 활성화되어 있으면 차단
      if (policy.auto_block_on_critical) {
        await autoBlockUser(userId, 'rapid_exchanges', `1분 내 ${(rapidExchangeCount || 0) + 1}회 기프티콘 교환 시도`)
        // 전화번호도 차단
        await autoBlockPhoneNumber(phoneNumber, 'rapid_exchanges', `1분 내 ${(rapidExchangeCount || 0) + 1}회 기프티콘 교환 시도`)
        return {
          blocked: true,
          suspicious: false,
          reason: 'auto_blocked',
          description: '비정상적인 빠른 요청으로 자동 차단되었습니다',
        }
      }

      return {
        blocked: false,
        suspicious: true,
        severity: 'critical',
        description: `1분 내 과도한 기프티콘 교환 시도 (${(rapidExchangeCount || 0) + 1}회)`,
      }
    }

    // 6. 시간당 교환 패턴 (의심)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)

    const { count: hourlyCount } = await supabase
      .from('gifti_exchanges')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', oneHourAgo.toISOString())

    const threshold = policy.suspicious_threshold.exchanges_per_hour

    if ((hourlyCount || 0) >= threshold) {
      // 의심 활동 기록
      await logSuspiciousActivity(
        userId,
        'rapid_exchanges',
        'high',
        `1시간 내 과도한 기프티콘 교환 (${(hourlyCount || 0) + 1}/${threshold})`,
        { hourly_count: (hourlyCount || 0) + 1, threshold, phone_number: phoneNumber }
      )

      return {
        blocked: false,
        suspicious: true,
        severity: 'high',
        description: `1시간 내 과도한 기프티콘 교환 (${(hourlyCount || 0) + 1}/${threshold})`,
      }
    }

    return { blocked: false, suspicious: false }
  } catch (error) {
    console.error('Exchange security check error:', error)
    return {
      blocked: true,
      suspicious: false,
      reason: 'security_check_error',
      description: '보안 체크 중 오류 발생',
    }
  }
}

/**
 * 자동 사용자 차단 (시스템에 의한 자동 차단)
 */
async function autoBlockUser(
  userId: string,
  reason: string,
  description: string
): Promise<void> {
  try {
    const supabase = await createServiceRoleClient()

    // 이미 차단된 사용자인지 확인
    const { data: existing } = await supabase
      .from('blocked_users')
      .select('id')
      .eq('user_id', userId)
      .in('block_type', ['permanent', 'temporary'])
      .maybeSingle()

    if (existing) {
      return // 이미 차단됨
    }

    await supabase.from('blocked_users').insert({
      user_id: userId,
      block_type: 'suspicious',
      block_reason: reason,
      blocked_by: null, // 시스템 자동 차단
      notes: `[자동 차단] ${description}`,
    })

    console.log(`Auto-blocked user ${userId}: ${reason}`)
  } catch (error) {
    console.error('Auto block user error:', error)
  }
}

/**
 * 자동 전화번호 차단 (시스템에 의한 자동 차단)
 */
async function autoBlockPhoneNumber(
  phoneNumber: string,
  reason: string,
  description: string
): Promise<void> {
  try {
    const supabase = await createServiceRoleClient()

    // 이미 차단된 번호인지 확인
    const { data: existing } = await supabase
      .from('blocked_users')
      .select('id')
      .eq('phone_number', phoneNumber)
      .in('block_type', ['permanent', 'temporary'])
      .maybeSingle()

    if (existing) {
      return // 이미 차단됨
    }

    await supabase.from('blocked_users').insert({
      phone_number: phoneNumber,
      block_type: 'suspicious',
      block_reason: reason,
      blocked_by: null, // 시스템 자동 차단
      notes: `[자동 차단] ${description}`,
    })

    console.log(`Auto-blocked phone ${phoneNumber}: ${reason}`)
  } catch (error) {
    console.error('Auto block phone error:', error)
  }
}

/**
 * 의심 활동 메타데이터 타입
 */
export interface SuspiciousActivityMetadata {
  ip_address?: string
  user_agent?: string
  request_path?: string
  request_body?: Record<string, unknown>
  previous_attempts?: number
  [key: string]: unknown
}

/**
 * 의심 활동 로그 기록
 */
export async function logSuspiciousActivity(
  userId: string,
  activityType: string,
  severity: string,
  description: string,
  metadata?: SuspiciousActivityMetadata
): Promise<void> {
  try {
    const supabase = await createServiceRoleClient()

    await supabase.from('suspicious_activities').insert({
      user_id: userId,
      activity_type: activityType,
      severity,
      description,
      metadata,
      status: 'pending',
    })
  } catch (error) {
    console.error('Log suspicious activity error:', error)
  }
}

/**
 * 사용자 차단
 */
export async function blockUser(
  userId: string,
  blockType: 'permanent' | 'temporary' | 'suspicious',
  blockReason: string,
  blockedBy: string,
  unblockAt?: string,
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createServiceRoleClient()

    const { error } = await supabase.from('blocked_users').insert({
      user_id: userId,
      block_type: blockType,
      block_reason: blockReason,
      blocked_by: blockedBy,
      unblock_at: unblockAt,
      notes,
    })

    if (error) {
      throw error
    }

    return { success: true }
  } catch (error) {
    console.error('Block user error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * 전화번호 차단
 */
export async function blockPhoneNumber(
  phoneNumber: string,
  blockType: 'permanent' | 'temporary',
  blockReason: string,
  blockedBy: string,
  unblockAt?: string,
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createServiceRoleClient()

    const { error } = await supabase.from('blocked_users').insert({
      phone_number: phoneNumber,
      block_type: blockType,
      block_reason: blockReason,
      blocked_by: blockedBy,
      unblock_at: unblockAt,
      notes,
    })

    if (error) {
      throw error
    }

    return { success: true }
  } catch (error) {
    console.error('Block phone error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * 차단 해제
 */
export async function unblockUser(blockId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createServiceRoleClient()

    const { error } = await supabase.from('blocked_users').delete().eq('id', blockId)

    if (error) {
      throw error
    }

    return { success: true }
  } catch (error) {
    console.error('Unblock user error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

