/**
 * Admin API Tests - Mock Utilities
 *
 * 관리자 API 테스트를 위한 공통 Mock 함수
 * - Supabase 클라이언트 Mock
 * - checkAdminAuth Mock
 * - NextRequest/NextResponse Mock
 */

/**
 * Mock Supabase 쿼리 빌더
 * 메서드 체이닝을 지원하는 모든 쿼리 메서드를 포함
 */
export const createMockQueryBuilder = <T>(
  resolvedValue: { data: T | null; error: { code?: string; message: string } | null; count?: number }
) => {
  const builder = {
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    upsert: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    neq: jest.fn().mockReturnThis(),
    gt: jest.fn().mockReturnThis(),
    gte: jest.fn().mockReturnThis(),
    lt: jest.fn().mockReturnThis(),
    lte: jest.fn().mockReturnThis(),
    in: jest.fn().mockReturnThis(),
    or: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    range: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue(resolvedValue),
    maybeSingle: jest.fn().mockResolvedValue(resolvedValue),
    then: jest.fn().mockImplementation((resolve) => resolve(resolvedValue)),
  }

  // range 호출 시에도 Promise 반환 지원
  builder.range = jest.fn().mockResolvedValue(resolvedValue)

  return builder
}

/**
 * Mock Supabase 클라이언트 생성
 * @param tableHandlers - 테이블별 핸들러 맵 { [tableName]: queryBuilder }
 */
export const createMockSupabaseClient = (
  tableHandlers: Record<string, ReturnType<typeof createMockQueryBuilder>>
) => {
  return {
    from: jest.fn().mockImplementation((tableName: string) => {
      return tableHandlers[tableName] || createMockQueryBuilder({ data: null, error: null })
    }),
  }
}

/**
 * checkAdminAuth Mock 생성자
 */
export const createAdminAuthMock = () => ({
  success: (adminId = 'admin-123') => ({
    isAdmin: true,
    adminId,
    error: undefined,
  }),
  failure: (error = 'Unauthorized') => ({
    isAdmin: false,
    adminId: undefined,
    error,
  }),
  forbidden: (error = 'Forbidden') => ({
    isAdmin: false,
    adminId: undefined,
    error,
  }),
})

/**
 * Mock NextRequest 클래스
 */
export class MockNextRequest {
  url: string
  method: string
  headers: Map<string, string>
  private _body: unknown

  constructor(
    input: string | URL,
    init?: { method?: string; body?: string; headers?: Record<string, string> }
  ) {
    this.url = typeof input === 'string' ? input : input.toString()
    this.method = init?.method || 'GET'
    this.headers = new Map(Object.entries(init?.headers || {}))
    this._body = init?.body ? JSON.parse(init.body) : null
  }

  async json() {
    return this._body
  }
}

/**
 * Mock NextResponse 클래스
 */
export class MockNextResponse {
  private _body: unknown
  status: number
  headers: Map<string, string>

  constructor(body: unknown, init?: { status?: number }) {
    this._body = body
    this.status = init?.status || 200
    this.headers = new Map()
  }

  async json() {
    return this._body
  }

  static json(data: unknown, init?: { status?: number }) {
    return new MockNextResponse(data, init)
  }
}

/**
 * 표준 Mock 설정 함수
 * Jest 모듈 모킹을 설정합니다
 */
export const setupStandardMocks = () => {
  // next/server Mock
  jest.mock('next/server', () => ({
    NextRequest: MockNextRequest,
    NextResponse: MockNextResponse,
  }))

  // next/cache Mock
  jest.mock('next/cache', () => ({
    revalidatePath: jest.fn(),
  }))
}

/**
 * 응답 검증 헬퍼
 */
export const expectApiResponse = {
  success: async (
    response: { status: number; json: () => Promise<unknown> },
    expectedStatus = 200
  ) => {
    expect(response.status).toBe(expectedStatus)
    const data = (await response.json()) as { success?: boolean }
    expect(data.success).toBe(true)
    return data
  },

  error: async (
    response: { status: number; json: () => Promise<unknown> },
    expectedStatus: number,
    expectedError?: string
  ) => {
    expect(response.status).toBe(expectedStatus)
    const data = (await response.json()) as { error?: string }
    if (expectedError) {
      expect(data.error).toContain(expectedError)
    }
    return data
  },

  unauthorized: async (response: { status: number; json: () => Promise<unknown> }) => {
    return expectApiResponse.error(response, 401, 'Unauthorized')
  },

  notFound: async (response: { status: number; json: () => Promise<unknown> }) => {
    return expectApiResponse.error(response, 404)
  },

  badRequest: async (
    response: { status: number; json: () => Promise<unknown> },
    expectedError?: string
  ) => {
    return expectApiResponse.error(response, 400, expectedError)
  },
}
