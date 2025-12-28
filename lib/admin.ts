import { cookies } from 'next/headers'
import { verifyAdminToken } from '@/lib/auth/admin-jwt'
import { devLog, logger } from '@/lib/utils/logger'

// 에러 타입 상수 (토큰 만료와 무효를 구분)
export const AUTH_ERROR = {
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  UNAUTHORIZED: 'Unauthorized',
  FORBIDDEN: 'Forbidden: Admin access required',
  INTERNAL_ERROR: 'Internal server error',
} as const

export type AuthErrorType = typeof AUTH_ERROR[keyof typeof AUTH_ERROR]

/**
 * 관리자 권한 확인
 * admin-session 쿠키의 JWT 토큰으로 관리자 권한 확인
 *
 * @returns { isAdmin: boolean, user: { username: string } | null, error: string | null, isExpired: boolean }
 *
 * @note API Route에서 직접 호출하지 말고 withAdminAuth 미들웨어를 사용하세요.
 * 미들웨어가 에러 처리, 인증 로직을 캡슐화하여 일관된 응답을 제공합니다.
 *
 * @example
 * ```typescript
 * // 권장 방식: withAdminAuth 미들웨어 사용
 * import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
 *
 * export const POST = withAdminAuth(async (request, { adminId }) => {
 *   // adminId 사용 가능
 *   return NextResponse.json({ success: true })
 * })
 * ```
 * @see {@link @/lib/middleware/withAdminAuth}
 */
export async function checkAdminAuth() {
  try {
    // 1. admin-session 쿠키 확인
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get('admin-session')

    devLog.info('[Admin Auth] Cookie check', {
      hasCookie: !!sessionCookie,
    })

    if (!sessionCookie) {
      devLog.info('[Admin Auth] No cookie found - Unauthorized')
      return {
        isAdmin: false,
        user: null,
        adminId: null,
        error: AUTH_ERROR.UNAUTHORIZED,
        isExpired: false,
      }
    }

    // 2. JWT 토큰 검증
    const verifyResult = await verifyAdminToken(sessionCookie.value)

    if (!verifyResult.valid || !verifyResult.payload) {
      const isExpired = verifyResult.error === 'Token expired'
      devLog.info('[Admin Auth] Token verification failed', {
        error: verifyResult.error,
        isExpired,
      })

      // 토큰 만료 시 쿠키 자동 삭제
      if (isExpired) {
        cookieStore.set('admin-session', '', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 0,
          path: '/',
        })
        devLog.info('[Admin Auth] Expired token cookie cleared')
      }

      return {
        isAdmin: false,
        user: null,
        adminId: null,
        error: isExpired ? AUTH_ERROR.TOKEN_EXPIRED : AUTH_ERROR.TOKEN_INVALID,
        isExpired,
      }
    }

    const { sub: username, role } = verifyResult.payload

    // 3. 관리자 역할 확인
    if (role !== 'admin') {
      devLog.info('[Admin Auth] Invalid role')
      return {
        isAdmin: false,
        user: null,
        adminId: null,
        error: AUTH_ERROR.FORBIDDEN,
        isExpired: false,
      }
    }

    // 4. 관리자 아이디 일치 확인
    const adminUsername = process.env.ADMIN_USERNAME?.trim()
    if (username !== adminUsername) {
      devLog.info('[Admin Auth] Username mismatch')
      return {
        isAdmin: false,
        user: null,
        adminId: null,
        error: AUTH_ERROR.FORBIDDEN,
        isExpired: false,
      }
    }

    devLog.info('[Admin Auth] Auth successful')
    return {
      isAdmin: true,
      user: { username },
      adminId: username,
      error: null,
      isExpired: false,
    }
  } catch (error) {
    logger.error('Admin auth check error', error)
    return {
      isAdmin: false,
      user: null,
      adminId: null,
      error: AUTH_ERROR.INTERNAL_ERROR,
      isExpired: false,
    }
  }
}
