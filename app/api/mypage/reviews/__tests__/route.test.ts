/**
 * 내 리뷰 목록 API 테스트
 *
 * TDD Red-Green-Refactor 패턴
 */

import type { SupabaseClient } from '@supabase/supabase-js'
import { Result } from '@/shared/result'
import { UnauthorizedError } from '@/domain/errors/DomainError'

// Mock 설정
const mockAuthenticateUser = jest.fn()
const mockCreateAdminClient = jest.fn()

jest.mock('@/src/infrastructure/auth/authHelpers', () => ({
  authenticateUser: () => mockAuthenticateUser(),
  createAdminClient: () => mockCreateAdminClient(),
}))

// Mock NextRequest and NextResponse
jest.mock('next/server', () => {
  class MockNextRequest {
    url: string
    method: string
    headers: Map<string, string>

    constructor(input: string | URL, init?: RequestInit) {
      this.url = typeof input === 'string' ? input : input.toString()
      this.method = init?.method || 'GET'
      this.headers = new Map()
    }
  }

  class MockNextResponse {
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

  return {
    NextRequest: MockNextRequest,
    NextResponse: MockNextResponse,
  }
})

import { GET } from '../route'
import { NextRequest } from 'next/server'

// Mock 데이터
const mockUser = {
  id: 'user-123',
  email: 'test@example.com',
  name: 'Test User',
  provider: 'google',
}

const mockSupabase = {} as SupabaseClient

const mockInternalReviews = [
  {
    id: 'review-1',
    rating: 5,
    comment: '좋은 서비스입니다',
    is_public: true,
    created_at: '2024-01-15T10:00:00Z',
    reports: {
      payments: {
        product_categories: { name: '2025 신년운세' }
      }
    }
  },
]

const mockExternalReviews = [
  {
    id: 'ext-review-1',
    blog_url: 'https://blog.example.com/review1',
    title_extracted: '럭키베리 사주 후기',
    status: 'approved',
    auto_tier_id: 'tier_a',
    auto_tier_score: 85,
    admin_comment: null,
    created_at: '2024-01-14T10:00:00Z',
    verified_at: '2024-01-14T12:00:00Z',
    point_transactions: [{ amount: 5000 }]
  },
  {
    id: 'ext-review-2',
    blog_url: 'https://blog.example.com/review2',
    title_extracted: '사주 리뷰',
    status: 'pending',
    auto_tier_id: null,
    auto_tier_score: null,
    admin_comment: null,
    created_at: '2024-01-13T10:00:00Z',
    verified_at: null,
    point_transactions: []
  },
]

const mockReports = [
  {
    id: 'report-1',
    created_at: '2024-01-10T10:00:00Z',
    payments: {
      id: 'payment-1',
      product_categories: { name: '2025 신년운세' }
    },
    reviews: [{ id: 'review-1', rating: 5 }],
    external_reviews: []
  },
]

describe('GET /api/mypage/reviews', () => {
  const createMockRequest = (): NextRequest => {
    return new NextRequest('http://localhost:3000/api/mypage/reviews') as unknown as NextRequest
  }

  const createMockAdminClient = (options?: {
    internalReviews?: unknown[] | null
    internalError?: Error | null
    externalReviews?: unknown[] | null
    externalError?: Error | null
    reports?: unknown[] | null
    reportsError?: Error | null
  }) => {
    const {
      internalReviews = mockInternalReviews,
      internalError = null,
      externalReviews = mockExternalReviews,
      externalError = null,
      reports = mockReports,
      reportsError = null,
    } = options || {}

    return {
      from: jest.fn().mockImplementation((table: string) => ({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockImplementation((_column: string, _value: unknown) => {
            if (table === 'reviews') {
              return {
                order: jest.fn().mockResolvedValue({
                  data: internalReviews,
                  error: internalError,
                }),
              }
            }
            if (table === 'external_reviews') {
              return {
                order: jest.fn().mockResolvedValue({
                  data: externalReviews,
                  error: externalError,
                }),
              }
            }
            if (table === 'reports') {
              return {
                eq: jest.fn().mockReturnValue({
                  order: jest.fn().mockResolvedValue({
                    data: reports,
                    error: reportsError,
                  }),
                }),
              }
            }
            return {
              order: jest.fn().mockResolvedValue({ data: [], error: null }),
            }
          }),
        }),
      })),
    }
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('인증 성공', () => {
    it('should return reviews for authenticated user', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: mockSupabase })
      )
      mockCreateAdminClient.mockReturnValue(createMockAdminClient())

      // Act
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.internalReviews).toHaveLength(1)
      expect(data.externalReviews).toHaveLength(2)
    })

    it('should return correct stats', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: mockSupabase })
      )
      mockCreateAdminClient.mockReturnValue(createMockAdminClient())

      // Act
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(data.stats.totalInternal).toBe(1)
      expect(data.stats.totalExternal).toBe(2)
      expect(data.stats.pendingCount).toBe(1)
      expect(data.stats.approvedCount).toBe(1)
      expect(data.stats.totalPointsEarned).toBe(5000)
    })

    it('should return empty reviews when user has none', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: mockSupabase })
      )
      mockCreateAdminClient.mockReturnValue(createMockAdminClient({
        internalReviews: [],
        externalReviews: [],
        reports: [],
      }))

      // Act
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.internalReviews).toHaveLength(0)
      expect(data.externalReviews).toHaveLength(0)
    })
  })

  describe('인증 실패', () => {
    it('should return 401 when not authenticated', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.err(new UnauthorizedError('로그인이 필요합니다'))
      )

      // Act
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })
  })

  describe('에러 처리', () => {
    it('should handle database errors gracefully', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: mockSupabase })
      )
      mockCreateAdminClient.mockReturnValue(createMockAdminClient({
        internalError: new Error('DB Error'),
      }))

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert - still returns success but logs error
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
    })

    it('should return 500 on unexpected error', async () => {
      // Arrange
      mockAuthenticateUser.mockRejectedValue(new Error('Unexpected error'))

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('Internal server error')
    })
  })
})
