/**
 * Admin Points Users API
 *
 * GET /api/admin/points/users
 *
 * Clean Architecture 적용:
 * - withAdminAuth 미들웨어로 인증 처리
 * - Repository 직접 사용 (단순 조회)
 */

import { NextResponse } from 'next/server'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { createAdminPointRepository } from '@/infrastructure/admin'
import type { AdminPointUser, AdminPointStats } from '@/types/admin'

export const GET = withAdminAuth(async () => {
  const repository = await createAdminPointRepository()
  const result = await repository.getAllUsersWithPoints()

  if (result.isErr()) {
    console.error('Users query error:', result.getError())
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }

  const { users: repoUsers, stats: repoStats } = result.getValue()

  // 기존 API 응답 형식에 맞게 변환
  const formattedUsers: AdminPointUser[] = repoUsers.map((user) => ({
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    point_balance: user.pointBalance,
    total_earned: user.totalEarned,
    total_used: user.totalSpent, // naming convention 차이
    created_at: user.createdAt.toISOString(),
  }))

  // 기존 API 응답 형식에 맞게 통계 변환
  const stats: AdminPointStats = {
    total_points_issued: formattedUsers.reduce((sum, u) => sum + u.total_earned, 0),
    total_points_used: formattedUsers.reduce((sum, u) => sum + u.total_used, 0),
    total_points_balance: repoStats.totalPoints,
    users_with_points: formattedUsers.filter((u) => u.point_balance > 0).length,
  }

  return NextResponse.json({
    success: true,
    users: formattedUsers,
    stats,
  })
})
