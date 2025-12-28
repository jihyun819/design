/**
 * GET /api/referral/history
 *
 * 초대 내역 조회
 */

import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser } from '@/infrastructure/auth/authHelpers'
import { createGetReferralHistoryUseCase, createReferralRepository } from '@/infrastructure/referral'
import { ReferralHistoryResponse, ReferralHistoryItem } from '@/types/referral'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { ReferralStatus } from '@/domain/referral'

export async function GET(request: NextRequest) {
  try {
    // 1. 인증 확인
    const authResult = await authenticateUser()
    if (authResult.isErr()) {
      return NextResponse.json(
        { error: '로그인이 필요합니다' },
        { status: 401 }
      )
    }

    const { user } = authResult.getValue()
    const userId = user.id

    // 2. UseCase 실행
    const useCase = await createGetReferralHistoryUseCase()
    const result = await useCase.execute({ userId })

    if (result.isErr()) {
      const error = result.getError()
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    const { referrals, stats } = result.getValue()

    // 3. 피초대자 정보 조회 (프라이버시를 위해 부분만)
    const supabase = await createServerSupabaseClient()
    const refereeIds = referrals
      .filter(r => r.refereeId)
      .map(r => r.refereeId!.value)

    const { data: profiles } = refereeIds.length > 0
      ? await supabase
          .from('profiles')
          .select('id, email, name')
          .in('id', refereeIds)
      : { data: [] }

    const profileMap = new Map<string, { id: string; email: string | null; name: string | null }>(
      (profiles ?? []).map((p: { id: string; email: string | null; name: string | null }) => [p.id, p])
    )

    // 4. 응답 구성
    const historyItems: ReferralHistoryItem[] = referrals
      .filter(r => r.status !== ReferralStatus.PENDING) // 미사용 코드 제외
      .map(r => {
        const profile = r.refereeId ? profileMap.get(r.refereeId.value) : null
        return {
          id: r.id,
          refereeEmail: profile?.email ? maskEmail(profile.email) : null,
          refereeName: profile?.name ? maskName(profile.name) : null,
          status: r.status as 'pending' | 'active' | 'completed' | 'expired',
          pointsGranted: r.inviterPointsGranted,
          createdAt: r.createdAt.toISOString(),
          completedAt: r.completedAt?.toISOString() ?? null,
        }
      })

    const response: ReferralHistoryResponse = {
      referrals: historyItems,
      stats,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('초대 내역 조회 오류:', error)
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}

/**
 * 이메일 마스킹 (a***@example.com)
 */
function maskEmail(email: string): string {
  const [local, domain] = email.split('@')
  if (!local || !domain) return '***@***.***'
  return `${local[0]}***@${domain}`
}

/**
 * 이름 마스킹 (홍*동)
 */
function maskName(name: string): string {
  if (name.length <= 1) return '*'
  if (name.length === 2) return `${name[0]}*`
  return `${name[0]}${'*'.repeat(name.length - 2)}${name[name.length - 1]}`
}
