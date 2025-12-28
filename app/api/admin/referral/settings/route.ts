/**
 * GET/PUT /api/admin/referral/settings
 *
 * 레퍼럴 정책 조회/수정 (관리자 전용)
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { createReferralRepository } from '@/infrastructure/referral'
import { ReferralRewardsPolicy, UpdateReferralPolicyRequest } from '@/types/referral'

/**
 * 관리자 인증 확인
 */
async function checkAdmin(): Promise<{ isAdmin: boolean; error?: string }> {
  try {
    const supabase = await createServerSupabaseClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user?.email) {
      return { isAdmin: false, error: '로그인이 필요합니다' }
    }

    // admin_settings에서 admin_emails 확인
    const { data: setting } = await supabase
      .from('admin_settings')
      .select('setting_value')
      .eq('setting_key', 'admin_emails')
      .single()

    const adminEmails = setting?.setting_value as string[] ?? []

    if (!adminEmails.includes(user.email)) {
      return { isAdmin: false, error: '관리자 권한이 필요합니다' }
    }

    return { isAdmin: true }
  } catch (e) {
    return { isAdmin: false, error: '인증 확인 중 오류가 발생했습니다' }
  }
}

/**
 * GET: 레퍼럴 정책 조회
 */
export async function GET(request: NextRequest) {
  const adminCheck = await checkAdmin()
  if (!adminCheck.isAdmin) {
    return NextResponse.json({ error: adminCheck.error }, { status: 403 })
  }

  try {
    const repository = await createReferralRepository()
    const result = await repository.getReferralPolicy()

    if (result.isErr()) {
      return NextResponse.json(
        { error: result.getError().message },
        { status: 500 }
      )
    }

    return NextResponse.json(result.getValue())
  } catch (e) {
    console.error('[Admin Referral] Get policy error:', e)
    return NextResponse.json(
      { error: '정책 조회 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}

/**
 * PUT: 레퍼럴 정책 수정
 */
export async function PUT(request: NextRequest) {
  const adminCheck = await checkAdmin()
  if (!adminCheck.isAdmin) {
    return NextResponse.json({ error: adminCheck.error }, { status: 403 })
  }

  try {
    const body = await request.json() as UpdateReferralPolicyRequest

    // 유효성 검사
    if (body.inviterPoints !== undefined && body.inviterPoints < 0) {
      return NextResponse.json(
        { error: '초대자 포인트는 0 이상이어야 합니다' },
        { status: 400 }
      )
    }

    if (body.inviteeDiscount !== undefined && body.inviteeDiscount < 0) {
      return NextResponse.json(
        { error: '피초대자 할인 금액은 0 이상이어야 합니다' },
        { status: 400 }
      )
    }

    if (body.discountValidityHours !== undefined && (body.discountValidityHours < 1 || body.discountValidityHours > 168)) {
      return NextResponse.json(
        { error: '할인 유효 시간은 1~168시간 사이여야 합니다' },
        { status: 400 }
      )
    }

    const repository = await createReferralRepository()
    const result = await repository.updateReferralPolicy(body)

    if (result.isErr()) {
      return NextResponse.json(
        { error: result.getError().message },
        { status: 500 }
      )
    }

    // 업데이트된 정책 반환
    const updatedResult = await repository.getReferralPolicy()
    if (updatedResult.isErr()) {
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({
      success: true,
      policy: updatedResult.getValue(),
    })
  } catch (e) {
    console.error('[Admin Referral] Update policy error:', e)
    return NextResponse.json(
      { error: '정책 수정 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}
