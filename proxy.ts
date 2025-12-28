import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const REFERRAL_COOKIE_NAME = 'referral_code'
const REFERRAL_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 // 7일

// Admin 난독화 경로 (보안: 추측 불가능한 경로 사용)
const ADMIN_SECRET_PATH = '/ctrl-8k3x9z'
const ADMIN_ACTUAL_PATH = '/admin'

/**
 * Next.js 16 Proxy
 * - Admin 경로 난독화 (보안)
 * - 레퍼럴 코드 URL 파라미터 처리 (?ref=CODE)
 */
export default function proxy(request: NextRequest) {
  const url = request.nextUrl
  const path = url.pathname

  // 1. 난독화 경로 → 실제 admin 경로로 리라이트
  if (path.startsWith(ADMIN_SECRET_PATH)) {
    const newPath = path.replace(ADMIN_SECRET_PATH, ADMIN_ACTUAL_PATH)
    const response = NextResponse.rewrite(new URL(newPath, request.url))
    // 쿠키로 허용된 세션임을 표시 (30분 유효)
    response.cookies.set('admin-access', '1', {
      maxAge: 30 * 60,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/admin',
    })
    // 현재 경로를 헤더로 전달 (layout에서 로그인 페이지 구분용)
    response.headers.set('x-pathname', newPath)
    return response
  }

  // 2. /admin 직접 접근 차단 (홈으로 리다이렉트)
  // 단, admin-access 쿠키가 있거나 내부 리다이렉트(referer 체크)면 허용
  if (path.startsWith(ADMIN_ACTUAL_PATH)) {
    const hasAdminAccess = request.cookies.get('admin-access')?.value === '1'
    const referer = request.headers.get('referer') || ''
    const isInternalRedirect = referer.includes('/ctrl-8k3x9z') || referer.includes('/admin')

    if (!hasAdminAccess && !isInternalRedirect) {
      return NextResponse.redirect(new URL('/', request.url))
    }

    // 내부 리다이렉트인 경우 쿠키 설정 (없으면)
    if (!hasAdminAccess && isInternalRedirect) {
      const response = NextResponse.next()
      response.cookies.set('admin-access', '1', {
        maxAge: 30 * 60,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/admin',
      })
      return response
    }
  }

  // 3. 레퍼럴 코드 처리
  const refCode = url.searchParams.get('ref')
  if (refCode && isValidReferralCode(refCode)) {
    url.searchParams.delete('ref')

    const response = NextResponse.redirect(url)
    response.cookies.set(REFERRAL_COOKIE_NAME, refCode.toUpperCase(), {
      maxAge: REFERRAL_COOKIE_MAX_AGE,
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })

    return response
  }

  return NextResponse.next()
}

/**
 * 레퍼럴 코드 유효성 검사
 * 8자리 영숫자 (혼동 문자 제외: 0, O, 1, I, L)
 */
function isValidReferralCode(code: string): boolean {
  if (!code || code.length !== 8) return false
  const validChars = /^[A-HJ-NP-Z2-9]+$/i
  return validChars.test(code)
}

export const config = {
  matcher: [
    // Admin routes (난독화 경로 + 실제 경로 모두 매칭)
    '/ctrl-8k3x9z/:path*',
    '/admin/:path*',
    // All pages for referral code handling (exclude api, static files)
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
