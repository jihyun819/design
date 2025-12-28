/**
 * 설정 API
 *
 * GET /api/mypage/settings - 설정 조회
 * PUT /api/mypage/settings - 설정 변경
 */

import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser, createAdminClient } from '@/src/infrastructure/auth/authHelpers'
import type { UserSettingsResponse, UpdateSettingsResponse } from '@/types/mypage'

// ============================================
// 타입 정의
// ============================================

/**
 * 프로필 업데이트 데이터 타입
 * profiles 테이블의 업데이트 가능한 필드만 정의
 */
interface ProfileUpdateData {
  phone?: string | null
  notification_sms?: boolean
  notification_kakao?: boolean
}

// Provider 이름 매핑
const PROVIDER_NAMES: Record<string, string> = {
  google: '구글',
  kakao: '카카오',
  naver: '네이버',
  email: '이메일',
}

// 전화번호 유효성 검사
function isValidPhoneNumber(phone: string): boolean {
  return /^01[0-9]{8,9}$/.test(phone)
}

export async function GET(request: NextRequest): Promise<NextResponse<UserSettingsResponse | { error: string }>> {
  try {
    // 공통 인증 헬퍼 사용
    const authResult = await authenticateUser()

    if (authResult.isErr()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { user } = authResult.getValue()
    const userId = user.id
    const provider = user.provider || 'email'
    const authEmail = user.email

    // Service role client로 DB 조회 (RLS 우회)
    const supabaseAdmin = createAdminClient()

    // 프로필 정보 조회
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('name, email, phone, notification_sms, notification_kakao, created_at')
      .eq('id', userId)
      .single()

    if (profileError && profileError.code !== 'PGRST116') {
      console.error('Profile query error:', profileError)
    }

    return NextResponse.json({
      success: true,
      settings: {
        name: profile?.name || '사용자',
        email: profile?.email || authEmail,
        phone: profile?.phone || null,
        provider,
        providerName: PROVIDER_NAMES[provider] || provider,
        notifications: {
          smsEnabled: profile?.notification_sms ?? true,
          kakaoEnabled: profile?.notification_kakao ?? true,
        },
        createdAt: profile?.created_at || null,
      },
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest): Promise<NextResponse<UpdateSettingsResponse | { error: string }>> {
  try {
    // 공통 인증 헬퍼 사용
    const authResult = await authenticateUser()

    if (authResult.isErr()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { user } = authResult.getValue()
    const userId = user.id

    // Request body 파싱
    const body = await request.json()
    const { phone, notifications } = body

    // 전화번호 유효성 검사
    if (phone !== undefined && phone !== null && phone !== '') {
      if (!isValidPhoneNumber(phone)) {
        return NextResponse.json(
          { error: '올바른 전화번호 형식이 아닙니다 (예: 01012345678)' },
          { status: 400 }
        )
      }
    }

    // Service role client로 DB 업데이트 (RLS 우회)
    const supabaseAdmin = createAdminClient()

    // 업데이트할 데이터 구성
    const updateData: Partial<ProfileUpdateData> = {}

    if (phone !== undefined) {
      updateData.phone = phone || null
    }

    if (notifications !== undefined) {
      if (notifications.smsEnabled !== undefined) {
        updateData.notification_sms = notifications.smsEnabled
      }
      if (notifications.kakaoEnabled !== undefined) {
        updateData.notification_kakao = notifications.kakaoEnabled
      }
    }

    // 업데이트할 데이터가 없으면 성공 반환
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({
        success: true,
        message: '변경할 설정이 없습니다',
      })
    }

    // 프로필 업데이트
    const { error: updateError } = await supabaseAdmin
      .from('profiles')
      .update(updateData)
      .eq('id', userId)

    if (updateError) {
      console.error('Profile update error:', updateError)
      return NextResponse.json(
        { error: '설정 변경에 실패했습니다' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: '설정이 변경되었습니다',
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
