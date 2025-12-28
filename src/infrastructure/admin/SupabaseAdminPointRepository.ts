/**
 * SupabaseAdminPointRepository
 *
 * 관리자용 포인트 조회 전용 리포지토리
 * 사용자 목록 + 포인트 통계 제공
 */

import { SupabaseClient } from '@supabase/supabase-js'
import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors'

/**
 * 관리자용 포인트 사용자 정보
 */
export type AdminPointUser = {
  id: string
  email: string
  name: string
  phone: string
  pointBalance: number
  totalEarned: number
  totalSpent: number
  createdAt: Date
}

/**
 * 관리자용 포인트 통계
 */
export type AdminPointStats = {
  totalUsers: number
  totalPoints: number
  totalTransactions: number
}

/**
 * 조회 결과 타입
 */
export type AdminPointsResult = {
  users: AdminPointUser[]
  stats: AdminPointStats
}

/**
 * 관리자용 포인트 리포지토리
 * 조회 전용 - 수정/삭제 기능 없음
 */
export class SupabaseAdminPointRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  /**
   * 모든 사용자의 포인트 정보 조회
   * 포인트 잔액 기준 내림차순 정렬
   */
  async getAllUsersWithPoints(): Promise<Result<AdminPointsResult, InfrastructureError>> {
    try {
      // 1. 사용자 목록 조회
      const { data: users, error: usersError } = await this.supabase
        .from('profiles')
        .select('id, email, name, phone, point_balance, created_at')
        .order('point_balance', { ascending: false })

      if (usersError) {
        return Result.err(InfrastructureError.databaseError(usersError.message))
      }

      // 2. 트랜잭션 조회 (적립/사용 집계용)
      const { data: transactions, error: txError } = await this.supabase
        .from('point_transactions')
        .select('user_id, amount')

      if (txError) {
        return Result.err(InfrastructureError.databaseError(txError.message))
      }

      // 3. 사용자별 적립/사용 집계
      const userStatsMap = new Map<string, { earned: number; spent: number }>()

      for (const tx of transactions || []) {
        const existing = userStatsMap.get(tx.user_id) || { earned: 0, spent: 0 }
        if (tx.amount > 0) {
          existing.earned += tx.amount
        } else {
          existing.spent += Math.abs(tx.amount)
        }
        userStatsMap.set(tx.user_id, existing)
      }

      // 4. 결과 조합
      const enrichedUsers: AdminPointUser[] = (users || []).map((user) => ({
        id: user.id,
        email: user.email || '',
        name: user.name || '',
        phone: user.phone || '',
        pointBalance: user.point_balance || 0,
        totalEarned: userStatsMap.get(user.id)?.earned || 0,
        totalSpent: userStatsMap.get(user.id)?.spent || 0,
        createdAt: new Date(user.created_at),
      }))

      // 5. 통계 계산
      const stats: AdminPointStats = {
        totalUsers: enrichedUsers.length,
        totalPoints: enrichedUsers.reduce((sum, u) => sum + u.pointBalance, 0),
        totalTransactions: transactions?.length || 0,
      }

      return Result.ok({ users: enrichedUsers, stats })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      return Result.err(
        new InfrastructureError(errorMessage, error instanceof Error ? error : undefined)
      )
    }
  }
}
