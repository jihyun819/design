import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createAdminToken } from '@/lib/auth/admin-jwt'
import { checkLoginRateLimit, resetLoginAttempts, getRateLimitHeaders } from '@/lib/rate-limit'
import { devLog, logger } from '@/lib/utils/logger'

export async function POST(request: NextRequest) {
  // Rate Limiting 적용
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ||
             request.headers.get('x-real-ip') ||
             'unknown'

  const rateLimitResult = checkLoginRateLimit(ip)

  if (!rateLimitResult.allowed) {
    devLog.warn('[Admin Login] Rate limit exceeded', { ip })
    return NextResponse.json(
      { error: `너무 많은 로그인 시도입니다. ${rateLimitResult.retryAfter}초 후에 다시 시도해주세요.` },
      {
        status: 429,
        headers: getRateLimitHeaders(rateLimitResult)
      }
    )
  }

  try {
    const { username, password } = await request.json()

    // 환경변수에서 관리자 계정 정보 가져오기
    const adminUsername = process.env.ADMIN_USERNAME?.trim()
    const adminPassword = process.env.ADMIN_PASSWORD?.trim()

    if (!adminUsername || !adminPassword) {
      logger.error('Admin credentials not configured in environment variables')
      return NextResponse.json(
        { error: '관리자 계정이 설정되지 않았습니다.' },
        { status: 500 }
      )
    }

    // 인증 확인
    if (username !== adminUsername || password !== adminPassword) {
      devLog.info('[Admin Login] Authentication failed', { username })
      return NextResponse.json(
        { error: '아이디 또는 비밀번호가 올바르지 않습니다.' },
        {
          status: 401,
          headers: getRateLimitHeaders(rateLimitResult)
        }
      )
    }

    // JWT 토큰 생성
    const sessionToken = await createAdminToken(adminUsername)

    devLog.info('[Admin Login] JWT token created', {
      username: adminUsername,
      tokenLength: sessionToken.length
    })

    // 쿠키 설정
    const cookieStore = await cookies()
    cookieStore.set('admin-session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24시간
      path: '/',
    })

    // 로그인 성공 시 rate limit 초기화
    resetLoginAttempts(ip)

    devLog.info('[Admin Login] Login successful')

    return NextResponse.json({ success: true })
  } catch (error) {
    logger.error('Admin login error', error)
    return NextResponse.json(
      { error: '로그인 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
