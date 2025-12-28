/**
 * 조건부 로깅 유틸리티
 * 프로덕션 환경에서 민감 정보 로깅 방지
 */

const IS_DEV = process.env.NODE_ENV !== 'production'

/**
 * 개발 환경 전용 로거
 * 프로덕션에서는 자동으로 비활성화됨
 */
export const devLog = {
  info: (message: string, data?: object) => {
    if (IS_DEV) console.log(`[DEV] ${message}`, data ?? '')
  },
  warn: (message: string, data?: object) => {
    if (IS_DEV) console.warn(`[DEV] ${message}`, data ?? '')
  },
  debug: (message: string, data?: object) => {
    if (IS_DEV) console.debug(`[DEV] ${message}`, data ?? '')
  },
}

/**
 * 프로덕션에서도 사용 가능한 로거
 * 민감 정보를 자동으로 마스킹
 */
export const logger = {
  info: (message: string, data?: object) => {
    console.log(`[INFO] ${message}`, sanitizeData(data))
  },
  warn: (message: string, data?: object) => {
    console.warn(`[WARN] ${message}`, sanitizeData(data))
  },
  error: (message: string, error?: unknown) => {
    const errorMessage = error instanceof Error ? error.message : String(error ?? '')
    console.error(`[ERROR] ${message}`, errorMessage)
  },
}

/**
 * 민감 정보 마스킹
 */
function sanitizeData(data?: object): object | string {
  if (!data) return ''

  const sensitiveKeys = ['token', 'password', 'secret', 'key', 'authorization']
  const sanitized: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(data)) {
    if (sensitiveKeys.some(k => key.toLowerCase().includes(k))) {
      sanitized[key] = '[REDACTED]'
    } else if (typeof value === 'string' && value.length > 20) {
      // 긴 문자열은 일부만 표시
      sanitized[key] = value.substring(0, 10) + '...'
    } else {
      sanitized[key] = value
    }
  }

  return sanitized
}