/**
 * 포인트 잔액 조회 API 테스트
 *
 * TDD Red-Green-Refactor 패턴
 */

import { Result } from '@/shared/result'
import { UnauthorizedError } from '@/domain/errors/DomainError'

// Mock 설정
const mockAuthenticateUser = jest.fn()
const mockCreateGetBalanceUseCase = jest.fn()
const mockGetBalanceExecute = jest.fn()

jest.mock('@/src/infrastructure/auth/authHelpers', () => ({
  authenticateUser: () => mockAuthenticateUser(),
}))

jest.mock('@/src/infrastructure/points/factories', () => ({
  createGetBalanceUseCase: () => mockCreateGetBalanceUseCase(),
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

describe('GET /api/points/balance', () => {
  const createMockRequest = (): NextRequest => {
    return new NextRequest('http://localhost:3000/api/points/balance') as unknown as NextRequest
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('인증 성공', () => {
    it('should return balance for authenticated user', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: {} })
      )
      mockCreateGetBalanceUseCase.mockResolvedValue({
        execute: mockGetBalanceExecute,
      })
      mockGetBalanceExecute.mockResolvedValue(
        Result.ok({
          userId: mockUser.id,
          balance: 15000,
          formattedBalance: '15,000P',
        })
      )

      // Act
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.balance).toBe(15000)
      expect(data.formattedBalance).toBe('15,000P')
    })

    it('should return zero balance for user with no points', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: {} })
      )
      mockCreateGetBalanceUseCase.mockResolvedValue({
        execute: mockGetBalanceExecute,
      })
      mockGetBalanceExecute.mockResolvedValue(
        Result.ok({
          userId: mockUser.id,
          balance: 0,
          formattedBalance: '0P',
        })
      )

      // Act
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.balance).toBe(0)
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
      mockCreateGetBalanceUseCase.mockResolvedValue({
        execute: mockGetBalanceExecute,
      })
      mockGetBalanceExecute.mockResolvedValue(
        Result.err({ message: '잔액 조회 실패' })
      )

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('잔액 조회 실패')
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
