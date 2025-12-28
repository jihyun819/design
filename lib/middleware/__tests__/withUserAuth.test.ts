/**
 * withUserAuth Middleware 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import type { SupabaseClient } from '@supabase/supabase-js'

// Mock authenticateUser
jest.mock('@/src/infrastructure/auth/authHelpers', () => ({
  authenticateUser: jest.fn(),
}))

// Mock NextRequest and NextResponse
jest.mock('next/server', () => {
  class MockNextRequest {
    url: string
    method: string
    headers: Map<string, string>
    private _body: unknown

    constructor(input: string | URL, init?: RequestInit) {
      this.url = typeof input === 'string' ? input : input.toString()
      this.method = init?.method || 'GET'
      this.headers = new Map()
      this._body = init?.body
    }

    async json() {
      if (typeof this._body === 'string') {
        return JSON.parse(this._body)
      }
      return this._body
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

import { withUserAuth, UserContext } from '../withUserAuth'
import { authenticateUser } from '@/src/infrastructure/auth/authHelpers'
import { Result } from '@/shared/result'
import { UnauthorizedError } from '@/domain/errors/DomainError'
import { NextRequest, NextResponse } from 'next/server'

const mockAuthenticateUser = authenticateUser as jest.MockedFunction<typeof authenticateUser>

// Mock 사용자 데이터
const mockUser = {
  id: 'user-123',
  email: 'test@example.com',
  name: 'Test User',
  provider: 'google',
}

const mockSupabase = {} as SupabaseClient

describe('withUserAuth', () => {
  // Test fixtures
  const createMockRequest = (url = 'http://localhost:3000/api/mypage/profile'): NextRequest => {
    return new NextRequest(url) as unknown as NextRequest
  }

  const createMockHandler = () => {
    return jest.fn(async (_request: NextRequest, _context: UserContext) => {
      return NextResponse.json({ success: true })
    })
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('인증 성공', () => {
    it('should call handler with user context when authenticated', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({
          user: mockUser,
          supabase: mockSupabase,
        })
      )
      const handler = createMockHandler()
      const wrappedHandler = withUserAuth(handler)
      const request = createMockRequest()

      // Act
      const response = await wrappedHandler(request)
      const data = await response.json()

      // Assert
      expect(handler).toHaveBeenCalledWith(
        request,
        {
          userId: 'user-123',
          user: mockUser,
          supabase: mockSupabase,
        },
        undefined
      )
      expect(data).toEqual({ success: true })
    })

    it('should pass request object to handler unchanged', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({
          user: mockUser,
          supabase: mockSupabase,
        })
      )
      const handler = createMockHandler()
      const wrappedHandler = withUserAuth(handler)
      const request = createMockRequest('http://localhost:3000/api/points/balance')

      // Act
      await wrappedHandler(request)

      // Assert
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0]).toBe(request)
    })

    it('should pass routeParams to handler', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({
          user: mockUser,
          supabase: mockSupabase,
        })
      )

      interface RouteParams {
        params: Promise<{ id: string }>
      }

      const handler = jest.fn(
        async (_request: NextRequest, _context: UserContext, routeParams?: RouteParams) => {
          const params = await routeParams?.params
          return NextResponse.json({ id: params?.id })
        }
      )

      const wrappedHandler = withUserAuth(handler)
      const request = createMockRequest()
      const routeParams: RouteParams = { params: Promise.resolve({ id: 'report-456' }) }

      // Act
      const response = await wrappedHandler(request, routeParams)
      const data = await response.json()

      // Assert
      expect(data).toEqual({ id: 'report-456' })
    })
  })

  describe('인증 실패 - Unauthorized (401)', () => {
    it('should return 401 when not authenticated', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.err(new UnauthorizedError('로그인이 필요합니다'))
      )
      const handler = createMockHandler()
      const wrappedHandler = withUserAuth(handler)
      const request = createMockRequest()

      // Act
      const response = await wrappedHandler(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data).toEqual({ error: 'Unauthorized' })
      expect(handler).not.toHaveBeenCalled()
    })

    it('should return 401 when session expired', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.err(UnauthorizedError.tokenExpired())
      )
      const handler = createMockHandler()
      const wrappedHandler = withUserAuth(handler)
      const request = createMockRequest()

      // Act
      const response = await wrappedHandler(request)

      // Assert
      expect(response.status).toBe(401)
      expect(handler).not.toHaveBeenCalled()
    })
  })

  describe('에러 핸들링', () => {
    it('should return 500 when handler throws error', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({
          user: mockUser,
          supabase: mockSupabase,
        })
      )
      const handler = jest.fn().mockRejectedValue(new Error('Handler error'))
      const wrappedHandler = withUserAuth(handler)
      const request = createMockRequest()

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const response = await wrappedHandler(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data).toEqual({ error: 'Internal server error' })
    })

    it('should log error when handler throws', async () => {
      // Arrange
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({
          user: mockUser,
          supabase: mockSupabase,
        })
      )
      const handler = jest.fn().mockRejectedValue(new Error('Test error'))
      const wrappedHandler = withUserAuth(handler)
      const request = createMockRequest()

      // Act
      await wrappedHandler(request)

      // Assert
      expect(consoleSpy).toHaveBeenCalledWith('User API error:', expect.any(Error))
      consoleSpy.mockRestore()
    })
  })

  describe('타입 안정성', () => {
    it('should provide UserContext with userId, user, and supabase to handler', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({
          user: mockUser,
          supabase: mockSupabase,
        })
      )

      let capturedContext: UserContext | undefined
      const handler = jest.fn(async (_request: NextRequest, context: UserContext) => {
        capturedContext = context
        return NextResponse.json({ success: true })
      })

      const wrappedHandler = withUserAuth(handler)
      const request = createMockRequest()

      // Act
      await wrappedHandler(request)

      // Assert
      expect(capturedContext).toBeDefined()
      expect(capturedContext?.userId).toBe('user-123')
      expect(capturedContext?.user).toEqual(mockUser)
      expect(capturedContext?.supabase).toBe(mockSupabase)
    })
  })
})
