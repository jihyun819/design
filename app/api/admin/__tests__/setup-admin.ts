/**
 * Admin API 통합 테스트 공통 설정
 *
 * 모든 Admin API 테스트에서 공유하는 설정
 * - Mock 설정
 * - 공통 beforeEach/afterEach
 * - 재사용 가능한 테스트 헬퍼
 */

// Export all from utils
export * from './utils/admin-mocks'
export * from './utils/test-factories'

// Export from existing setup (backward compatibility)
export {
  mockAdminUser,
  mockRegularUser,
  createMockSupabase,
  createAuthSuccessResult,
  createAuthErrorResult,
  createUseCaseSuccessResult,
  createUseCaseErrorResult,
  MockNextResponse as LegacyMockNextResponse,
  MockNextRequest as LegacyMockNextRequest,
} from './setup'

/**
 * 모듈 캐시 클리어
 * 테스트 간 격리를 위해 동적 import 전에 호출
 */
export const clearModuleCache = (modulePath: string) => {
  // Jest의 모듈 캐시 리셋
  jest.resetModules()
}

/**
 * API 라우트 동적 임포트 헬퍼
 * 각 테스트에서 새로운 모듈 인스턴스를 가져옴
 */
export const importRouteHandler = async <T>(routePath: string): Promise<T> => {
  jest.resetModules()
  return import(routePath)
}

/**
 * 표준 Admin API 테스트 설정
 */
export const setupAdminApiTest = () => {
  // Mock 초기화
  beforeEach(() => {
    jest.clearAllMocks()
  })

  // 테스트 후 정리
  afterEach(() => {
    jest.restoreAllMocks()
  })
}

/**
 * API 요청 헬퍼 타입
 */
export interface ApiRequestConfig {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  body?: Record<string, unknown>
  headers?: Record<string, string>
}

/**
 * API 요청 생성 헬퍼
 */
export const createApiRequest = (config: ApiRequestConfig) => {
  // Dynamic import to avoid issues with mock timing
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { NextRequest } = require('next/server')
  return new NextRequest(config.url, {
    method: config.method || 'GET',
    body: config.body ? JSON.stringify(config.body) : undefined,
    headers: config.headers,
  })
}

/**
 * 동적 라우트 파라미터 생성 헬퍼
 */
export const createRouteParams = <T extends Record<string, string>>(params: T) => ({
  params: Promise.resolve(params),
})

/**
 * 공통 DB 에러 객체
 */
export const dbErrors = {
  notFound: { code: 'PGRST116', message: 'Not found' },
  duplicate: { code: '23505', message: 'Duplicate key violation' },
  foreignKey: { code: '23503', message: 'Foreign key violation' },
  general: { code: 'GENERAL', message: 'Database error' },
}
