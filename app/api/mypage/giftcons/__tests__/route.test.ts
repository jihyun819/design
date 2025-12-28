/**
 * 기프티콘 내역 API 테스트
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

const mockExchanges = [
  {
    id: 'exchange-1',
    goods_code: 'GOODS001',
    goods_name: '스타벅스 아메리카노',
    point_cost: 5000,
    phone_number: '01012345678',
    status: 'completed',
    completed_at: '2024-01-15T10:00:00Z',
    created_at: '2024-01-15T09:00:00Z',
    error_message: null,
  },
  {
    id: 'exchange-2',
    goods_code: 'GOODS002',
    goods_name: '배스킨라빈스 싱글',
    point_cost: 3000,
    phone_number: '01012345678',
    status: 'failed',
    completed_at: null,
    created_at: '2024-01-14T09:00:00Z',
    error_message: '발송 실패',
  },
]

describe('GET /api/mypage/giftcons', () => {
  const createMockRequest = (): NextRequest => {
    return new NextRequest('http://localhost:3000/api/mypage/giftcons') as unknown as NextRequest
  }

  const createMockAdminClient = (exchangesData: unknown[] | null = mockExchanges, error: Error | null = null) => ({
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          order: jest.fn().mockResolvedValue({
            data: exchangesData,
            error: error,
          }),
        }),
      }),
    }),
  })

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('인증 성공', () => {
    it('should return giftcon exchanges for authenticated user', async () => {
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
      expect(data.exchanges).toHaveLength(2)
      expect(data.exchanges[0].id).toBe('exchange-1')
      expect(data.exchanges[0].goodsName).toBe('스타벅스 아메리카노')
    })

    it('should return correct stats for exchanges', async () => {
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
      expect(data.stats.totalExchanges).toBe(2)
      expect(data.stats.completedCount).toBe(1)
      expect(data.stats.failedCount).toBe(1)
      expect(data.stats.totalPointsUsed).toBe(5000) // only completed ones
    })

    it('should return empty exchanges when user has none', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: mockSupabase })
      )
      mockCreateAdminClient.mockReturnValue(createMockAdminClient([]))

      // Act
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.exchanges).toHaveLength(0)
      expect(data.stats.totalExchanges).toBe(0)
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
    it('should return 500 when database query fails', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: mockSupabase })
      )
      mockCreateAdminClient.mockReturnValue(
        createMockAdminClient(null, new Error('DB Error'))
      )

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('기프티콘 내역을 불러오는데 실패했습니다')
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
