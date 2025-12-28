/**
 * 포인트 내역 조회 API 테스트
 *
 * TDD Red-Green-Refactor 패턴
 */

import { Result } from '@/shared/result'
import { UnauthorizedError } from '@/domain/errors/DomainError'

// Mock 설정
const mockAuthenticateUser = jest.fn()
const mockCreateGetTransactionHistoryUseCase = jest.fn()
const mockGetHistoryExecute = jest.fn()

jest.mock('@/src/infrastructure/auth/authHelpers', () => ({
  authenticateUser: () => mockAuthenticateUser(),
}))

jest.mock('@/src/infrastructure/points/factories', () => ({
  createGetTransactionHistoryUseCase: () => mockCreateGetTransactionHistoryUseCase(),
}))

// Mock NextRequest and NextResponse
jest.mock('next/server', () => {
  class MockNextRequest {
    url: string
    method: string
    headers: Map<string, string>
    nextUrl: { searchParams: URLSearchParams }

    constructor(input: string | URL, init?: RequestInit) {
      this.url = typeof input === 'string' ? input : input.toString()
      this.method = init?.method || 'GET'
      this.headers = new Map()
      this.nextUrl = { searchParams: new URL(this.url).searchParams }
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

const mockTransactions = [
  {
    id: 'tx-1',
    amount: 5000,
    formattedAmount: '+5,000P',
    balanceAfter: 15000,
    transactionType: 'blog_review',
    transactionTypeLabel: '블로그 리뷰',
    referenceType: 'external_review',
    referenceId: 'review-1',
    description: '블로그 리뷰 승인',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'tx-2',
    amount: -3000,
    formattedAmount: '-3,000P',
    balanceAfter: 10000,
    transactionType: 'gift_exchange',
    transactionTypeLabel: '기프티콘 교환',
    referenceType: 'gift_exchange',
    referenceId: 'exchange-1',
    description: '스타벅스 아메리카노',
    createdAt: '2024-01-14T10:00:00Z',
  },
]

describe('GET /api/points/history', () => {
  const createMockRequest = (params?: Record<string, string>): NextRequest => {
    const url = new URL('http://localhost:3000/api/points/history')
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value)
      })
    }
    return new NextRequest(url.toString()) as unknown as NextRequest
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('인증 성공', () => {
    it('should return transaction history for authenticated user', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: {} })
      )
      mockCreateGetTransactionHistoryUseCase.mockResolvedValue({
        execute: mockGetHistoryExecute,
      })
      mockGetHistoryExecute.mockResolvedValue(
        Result.ok({
          transactions: mockTransactions,
          total: 2,
          hasMore: false,
        })
      )

      // Act
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.transactions).toHaveLength(2)
      expect(data.total).toBe(2)
      expect(data.hasMore).toBe(false)
    })

    it('should pass pagination parameters to use case', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: {} })
      )
      mockCreateGetTransactionHistoryUseCase.mockResolvedValue({
        execute: mockGetHistoryExecute,
      })
      mockGetHistoryExecute.mockResolvedValue(
        Result.ok({
          transactions: mockTransactions.slice(0, 1),
          total: 2,
          hasMore: true,
        })
      )

      // Act
      const request = createMockRequest({ limit: '10', offset: '0' })
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.hasMore).toBe(true)
      expect(mockGetHistoryExecute).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: mockUser.id,
          limit: 10,
          offset: 0,
        })
      )
    })

    it('should return empty transactions when user has none', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: {} })
      )
      mockCreateGetTransactionHistoryUseCase.mockResolvedValue({
        execute: mockGetHistoryExecute,
      })
      mockGetHistoryExecute.mockResolvedValue(
        Result.ok({
          transactions: [],
          total: 0,
          hasMore: false,
        })
      )

      // Act
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.transactions).toHaveLength(0)
      expect(data.total).toBe(0)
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

  describe('UseCase 오류', () => {
    it('should return 500 when use case fails', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: {} })
      )
      mockCreateGetTransactionHistoryUseCase.mockResolvedValue({
        execute: mockGetHistoryExecute,
      })
      mockGetHistoryExecute.mockResolvedValue(
        Result.err({ message: '내역 조회 실패' })
      )

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('내역 조회 실패')
    })
  })

  describe('예외 처리', () => {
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
