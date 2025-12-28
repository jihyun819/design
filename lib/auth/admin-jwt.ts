/**
 * 관리자 JWT 토큰 관리
 * jose 라이브러리를 사용한 표준 JWT 구현
 */
import * as jose from 'jose'

// JWT 시크릿 검증: ADMIN_JWT_SECRET 또는 ADMIN_PASSWORD 필수
const secretKey = process.env.ADMIN_JWT_SECRET || process.env.ADMIN_PASSWORD
if (!secretKey && process.env.NODE_ENV === 'production') {
  throw new Error('ADMIN_JWT_SECRET or ADMIN_PASSWORD environment variable is required in production')
}
export const JWT_SECRET = new TextEncoder().encode(secretKey || 'dev-only-secret-not-for-production')
export const JWT_ISSUER = 'luckyberry-admin'
export const JWT_AUDIENCE = 'luckyberry-admin-panel'
const EXPIRATION = '24h'

export interface AdminTokenPayload {
  sub: string      // username
  role: 'admin'
  iat: number
  exp: number
}

/**
 * 관리자 JWT 토큰 생성
 */
export async function createAdminToken(username: string): Promise<string> {
  return new jose.SignJWT({ role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(username)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(EXPIRATION)
    .sign(JWT_SECRET)
}

/**
 * 관리자 JWT 토큰 검증
 */
export async function verifyAdminToken(token: string): Promise<{
  valid: boolean
  payload: AdminTokenPayload | null
  error?: string
}> {
  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    })
    return {
      valid: true,
      payload: payload as unknown as AdminTokenPayload,
    }
  } catch (err) {
    if (err instanceof jose.errors.JWTExpired) {
      return { valid: false, payload: null, error: 'Token expired' }
    }
    if (err instanceof jose.errors.JWTClaimValidationFailed) {
      return { valid: false, payload: null, error: 'Invalid token claims' }
    }
    return { valid: false, payload: null, error: 'Invalid token' }
  }
}

/**
 * 토큰에서 사용자명 추출 (검증 없이)
 */
export function decodeTokenPayload(token: string): AdminTokenPayload | null {
  try {
    const payload = jose.decodeJwt(token)
    return payload as unknown as AdminTokenPayload
  } catch {
    return null
  }
}