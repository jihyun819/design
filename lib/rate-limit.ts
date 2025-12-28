/**
 * 로그인 Rate Limiting
 * 메모리 기반 구현 (서버리스 환경에서는 인스턴스별로 동작)
 */

interface RateLimitEntry {
  count: number
  firstRequest: number
}

// 로그인 시도 기록
const loginAttempts = new Map<string, RateLimitEntry>()

// 설정
const WINDOW_MS = 15 * 60 * 1000  // 15분
const MAX_ATTEMPTS = 5            // 최대 5회

// 메모리 정리 (1시간마다)
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of loginAttempts) {
      if (now - entry.firstRequest > WINDOW_MS) {
        loginAttempts.delete(key)
      }
    }
  }, 60 * 60 * 1000)
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetIn: number        // ms
  retryAfter?: number    // seconds (for 429 response)
}

/**
 * 로그인 시도 제한 확인
 * @param identifier - IP 주소 또는 사용자 식별자
 */
export function checkLoginRateLimit(identifier: string): RateLimitResult {
  const now = Date.now()
  const entry = loginAttempts.get(identifier)

  // 기록 없거나 윈도우 초과 시 초기화
  if (!entry || now - entry.firstRequest > WINDOW_MS) {
    loginAttempts.set(identifier, { count: 1, firstRequest: now })
    return {
      allowed: true,
      remaining: MAX_ATTEMPTS - 1,
      resetIn: WINDOW_MS,
    }
  }

  // 제한 초과
  if (entry.count >= MAX_ATTEMPTS) {
    const resetIn = WINDOW_MS - (now - entry.firstRequest)
    return {
      allowed: false,
      remaining: 0,
      resetIn,
      retryAfter: Math.ceil(resetIn / 1000),
    }
  }

  // 시도 횟수 증가
  entry.count++
  return {
    allowed: true,
    remaining: MAX_ATTEMPTS - entry.count,
    resetIn: WINDOW_MS - (now - entry.firstRequest),
  }
}

/**
 * 성공적인 로그인 후 기록 초기화
 */
export function resetLoginAttempts(identifier: string): void {
  loginAttempts.delete(identifier)
}

/**
 * Rate Limit 헤더 생성
 */
export function getRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    'X-RateLimit-Limit': String(MAX_ATTEMPTS),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(Math.ceil((Date.now() + result.resetIn) / 1000)),
  }

  if (result.retryAfter) {
    headers['Retry-After'] = String(result.retryAfter)
  }

  return headers
}