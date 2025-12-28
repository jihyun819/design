/**
 * 포인트 관리 API 통합 테스트
 *
 * P1 Priority Tests:
 * - 관리자 포인트 지급 (AdminGrantPointsUseCase)
 * - 포인트 잔액 조회 (GetBalanceUseCase)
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

// Import after mocks are set up
import { GET as getBalance } from '../../../points/balance/route'
import { NextRequest } from 'next/server'

// Test Data
const mockUser = {
  id: 'user-123',
  email: 'test@example.com',
  name: 'Test User',
  provider: 'google',
}

describe('Points API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/points/balance', () => {
    it('should return user balance using GetBalanceUseCase', async () => {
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
          balance: 25000,
          formattedBalance: '25,000P',
        })
      )

      // Act
      const request = new NextRequest(
        'http://localhost:3000/api/points/balance'
      ) as unknown as NextRequest
      const response = await getBalance(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.balance).toBe(25000)
      expect(data.formattedBalance).toBe('25,000P')
      expect(mockGetBalanceExecute).toHaveBeenCalledWith({
        userId: mockUser.id,
      })
    })

    it('should handle zero balance correctly', async () => {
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
      const request = new NextRequest(
        'http://localhost:3000/api/points/balance'
      ) as unknown as NextRequest
      const response = await getBalance(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.balance).toBe(0)
    })

    it('should return 401 for unauthenticated requests', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.err(new UnauthorizedError('로그인이 필요합니다'))
      )

      // Act
      const request = new NextRequest(
        'http://localhost:3000/api/points/balance'
      ) as unknown as NextRequest
      const response = await getBalance(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should return 500 when UseCase fails', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: {} })
      )
      mockCreateGetBalanceUseCase.mockResolvedValue({
        execute: mockGetBalanceExecute,
      })
      mockGetBalanceExecute.mockResolvedValue(
        Result.err({ message: '데이터베이스 오류' })
      )

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const request = new NextRequest(
        'http://localhost:3000/api/points/balance'
      ) as unknown as NextRequest
      const response = await getBalance(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('데이터베이스 오류')
    })
  })
})

describe('Points Domain Integration', () => {
  describe('Result Pattern', () => {
    it('should properly handle Result.ok values', () => {
      const result = Result.ok({ balance: 1000 })

      expect(result.isOk()).toBe(true)
      expect(result.isErr()).toBe(false)
      expect(result.getValue()).toEqual({ balance: 1000 })
    })

    it('should properly handle Result.err values', () => {
      const error = { message: 'Test error' }
      const result = Result.err(error)

      expect(result.isOk()).toBe(false)
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toEqual(error)
    })
  })
})
