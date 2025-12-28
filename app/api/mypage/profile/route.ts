import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser, createAdminClient } from '@/src/infrastructure/auth/authHelpers'

export async function GET(request: NextRequest) {
  try {
    // 공통 인증 헬퍼 사용
    const authResult = await authenticateUser()

    if (authResult.isErr()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { user } = authResult.getValue()

    // Service role client로 profiles 테이블에서 추가 정보 조회
    const supabaseAdmin = createAdminClient()

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('name, email, created_at')
      .eq('id', user.id)
      .single()

    if (profileError && profileError.code !== 'PGRST116') {
      console.error('Profile query error:', profileError)
    }

    // Provider 이름 매핑
    const providerNames: Record<string, string> = {
      google: '구글',
      kakao: '카카오',
      naver: '네이버',
      email: '이메일',
    }

    return NextResponse.json({
      success: true,
      profile: {
        id: user.id,
        name: profile?.name || user.name || '사용자',
        email: profile?.email || user.email,
        provider: user.provider,
        providerName: providerNames[user.provider || 'email'] || user.provider,
        createdAt: profile?.created_at,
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
