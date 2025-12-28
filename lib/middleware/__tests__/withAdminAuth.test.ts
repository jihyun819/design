/**
 * withAdminAuth Middleware 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

// Mock checkAdminAuth
jest.mock('@/lib/admin', () => ({
  checkAdminAuth: jest.fn(),
}))

// Mock NextRequest and NextResponse - define classes inside mock to avoid hoisting issues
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

import { withAdminAuth, AdminContext } from '../withAdminAuth'
import { checkAdminAuth } from '@/lib/admin'
import { NextRequest, NextResponse } from 'next/server'

const mockCheckAdminAuth = checkAdminAuth as jest.MockedFunction<typeof checkAdminAuth>

describe('withAdminAuth', () => {
  // Test fixtures
  const createMockRequest = (url = 'http://localhost:3000/api/admin/test'): NextRequest => {
    return new NextRequest(url) as unknown as NextRequest
  }

  const createMockHandler = () => {
    return jest.fn(async (_request: NextRequest, _context: AdminContext) => {
      return NextResponse.json({ success: true })
    })
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('인증 성공', () => {
    it('should call handler with adminId when authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({
        isAdmin: true,
        user: { username: 'admin' },
        adminId: 'admin',
        error: null,
      })
      const handler = createMockHandler()
      const wrappedHandler = withAdminAuth(handler)
      const request = createMockRequest()

      // Act
      const response = await wrappedHandler(request)
      const data = await response.json()

      // Assert
      expect(handler).toHaveBeenCalledWith(request, { adminId: 'admin' })
      expect(data).toEqual({ success: true })
    })

    it('should pass request object to handler unchanged', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({
        isAdmin: true,
        user: { username: 'testadmin' },
        adminId: 'testadmin',
        error: null,
      })
      const handler = createMockHandler()
      const wrappedHandler = withAdminAuth(handler)
      const request = createMockRequest('http://localhost:3000/api/admin/points/grant')

      // Act
      await wrappedHandler(request)

      // Assert
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0]).toBe(request)
    })
  })

  describe('인증 실패 - Unauthorized (401)', () => {
    it('should return 401 when no session cookie', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({
        isAdmin: false,
        user: null,
        adminId: null,
        error: 'Unauthorized',
      })
      const handler = createMockHandler()
      const wrappedHandler = withAdminAuth(handler)
      const request = createMockRequest()

      // Act
      const response = await wrappedHandler(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data).toEqual({ error: 'Unauthorized' })
      expect(handler).not.toHaveBeenCalled()
    })

    it('should return 401 when token expired', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({
        isAdmin: false,
        user: null,
        adminId: null,
        error: 'Unauthorized',
      })
      const handler = createMockHandler()
      const wrappedHandler = withAdminAuth(handler)
      const request = createMockRequest()

      // Act
      const response = await wrappedHandler(request)

      // Assert
      expect(response.status).toBe(401)
    })
  })

  describe('인증 실패 - Forbidden (403)', () => {
    it('should return 403 when user is not admin role', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({
        isAdmin: false,
        user: null,
        adminId: null,
        error: 'Forbidden: Admin access required',
      })
      const handler = createMockHandler()
      const wrappedHandler = withAdminAuth(handler)
      const request = createMockRequest()

      // Act
      const response = await wrappedHandler(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(403)
      expect(data).toEqual({ error: 'Forbidden: Admin access required' })
      expect(handler).not.toHaveBeenCalled()
    })

    it('should return 403 when username mismatch', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({
        isAdmin: false,
        user: null,
        adminId: null,
        error: 'Forbidden: Admin access required',
      })
      const handler = createMockHandler()
      const wrappedHandler = withAdminAuth(handler)
      const request = createMockRequest()

      // Act
      const response = await wrappedHandler(request)

      // Assert
      expect(response.status).toBe(403)
    })
  })

  describe('에러 핸들링', () => {
    it('should return 500 when handler throws error', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({
        isAdmin: true,
        user: { username: 'admin' },
        adminId: 'admin',
        error: null,
      })
      const handler = jest.fn().mockRejectedValue(new Error('Handler error'))
      const wrappedHandler = withAdminAuth(handler)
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
      mockCheckAdminAuth.mockResolvedValue({
        isAdmin: true,
        user: { username: 'admin' },
        adminId: 'admin',
        error: null,
      })
      const handler = jest.fn().mockRejectedValue(new Error('Test error'))
      const wrappedHandler = withAdminAuth(handler)
      const request = createMockRequest()

      // Act
      await wrappedHandler(request)

      // Assert
      expect(consoleSpy).toHaveBeenCalledWith('Admin API error:', expect.any(Error))
      consoleSpy.mockRestore()
    })

    it('should return 401 when adminId is null even if isAdmin is true', async () => {
      // Arrange
      // Edge case: isAdmin true but no adminId (should not happen in practice, but middleware handles it)
      mockCheckAdminAuth.mockResolvedValue({
        isAdmin: true,
        user: { username: 'admin' },
        adminId: null,
        error: null,
      } as ReturnType<typeof checkAdminAuth> extends Promise<infer R> ? R : never)
      const handler = createMockHandler()
      const wrappedHandler = withAdminAuth(handler)
      const request = createMockRequest()

      // Act
      const response = await wrappedHandler(request)

      // Assert
      expect(response.status).toBe(401)
      expect(handler).not.toHaveBeenCalled()
    })
  })

  describe('타입 안정성', () => {
    it('should provide AdminContext with adminId to handler', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({
        isAdmin: true,
        user: { username: 'superadmin' },
        adminId: 'superadmin',
        error: null,
      })

      let capturedContext: AdminContext | undefined
      const handler = jest.fn(async (_request: NextRequest, context: AdminContext) => {
        capturedContext = context
        return NextResponse.json({ success: true })
      })

      const wrappedHandler = withAdminAuth(handler)
      const request = createMockRequest()

      // Act
      await wrappedHandler(request)

      // Assert
      expect(capturedContext).toBeDefined()
      expect(capturedContext?.adminId).toBe('superadmin')
    })
  })
})
