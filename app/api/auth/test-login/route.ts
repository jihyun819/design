import { NextRequest, NextResponse } from 'next/server'
import { encode } from 'next-auth/jwt'
import { createClient } from '@supabase/supabase-js'

// 테스트 계정 정보 (고정)
const TEST_ACCOUNT = {
  id: '00000000-0000-0000-0000-000000000001',
  email: 'test1@luckberry.kr',
  name: '테스트사용자',
  password: 'test1234',
}

export async function POST(request: NextRequest) {
  // 1. 환경 제한 - production에서는 차단
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'Test login is not allowed in production' },
      { status: 403 }
    )
  }

  try {
    // 2. 요청 바디에서 비밀번호 확인 (선택적)
    let providedPassword = TEST_ACCOUNT.password
    try {
      const body = await request.json()
      if (body.password) {
        providedPassword = body.password
      }
    } catch {
      // body가 없어도 기본 비밀번호 사용
    }

    // 3. 비밀번호 검증
    if (providedPassword !== TEST_ACCOUNT.password) {
      return NextResponse.json(
        { error: 'Invalid password' },
        { status: 401 }
      )
    }

    // 4. Supabase에서 테스트 사용자 확인
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || ''
    )

    const { data: user, error: userError } = await supabase
      .from('next_auth_users')
      .select('id, email, name, image')
      .eq('email', TEST_ACCOUNT.email)
      .single()

    if (userError || !user) {
      console.error('Test user not found:', userError)
      return NextResponse.json(
        { error: 'Test user not found. Please run database setup first.' },
        { status: 404 }
      )
    }

    // 5. NextAuth JWT 토큰 생성
    const secret = process.env.NEXTAUTH_SECRET
    if (!secret) {
      return NextResponse.json(
        { error: 'NEXTAUTH_SECRET not configured' },
        { status: 500 }
      )
    }

    const token = await encode({
      token: {
        name: user.name,
        email: user.email,
        picture: user.image,
        userId: user.id,
        sub: user.id,
      },
      secret,
      maxAge: 30 * 24 * 60 * 60, // 30 days
    })

    // 6. 응답 생성 - 쿠키 설정
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      message: 'Test login successful. Redirecting to home...',
    })

    // NextAuth 세션 쿠키 설정
    // 개발 환경에서는 secure=false
    const isSecure = process.env.VERCEL_ENV === 'production'
    const cookieName = isSecure
      ? '__Secure-next-auth.session-token'
      : 'next-auth.session-token'

    response.cookies.set(cookieName, token, {
      httpOnly: true,
      secure: isSecure,
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    })

    return response
  } catch (error) {
    console.error('Test login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET 요청 - 테스트 계정 정보 확인 (개발용)
export async function GET(request: NextRequest) {
  // production 차단
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'Not allowed in production' },
      { status: 403 }
    )
  }

  return NextResponse.json({
    testAccount: {
      email: TEST_ACCOUNT.email,
      name: TEST_ACCOUNT.name,
      password: TEST_ACCOUNT.password,
    },
    usage: 'POST /api/auth/test-login with optional { password: "test1234" }',
  })
}
