/**
 * 설정 API 테스트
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

import { GET, PUT } from '../route'
import { NextRequest } from 'next/server'

// Mock 데이터
const mockUser = {
  id: 'user-123',
  email: 'test@example.com',
  name: 'Test User',
  provider: 'google',
}

const mockSupabase = {} as SupabaseClient

const mockProfile = {
  name: 'Test User',
  email: 'test@example.com',
  phone: '01012345678',
  notification_sms: true,
  notification_kakao: true,
  created_at: '2024-01-01T00:00:00Z',
}

describe('GET /api/mypage/settings', () => {
  const createMockRequest = (): NextRequest => {
    return new NextRequest('http://localhost:3000/api/mypage/settings') as unknown as NextRequest
  }

  const createMockAdminClient = (profile: unknown | null = mockProfile, error: Error | null = null) => ({
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({
            data: profile,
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
    it('should return settings for authenticated user', async () => {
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
      expect(data.settings.name).toBe('Test User')
      expect(data.settings.email).toBe('test@example.com')
      expect(data.settings.phone).toBe('01012345678')
      expect(data.settings.provider).toBe('google')
      expect(data.settings.providerName).toBe('구글')
    })

    it('should return default values when profile not found', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: mockSupabase })
      )
      mockCreateAdminClient.mockReturnValue(createMockAdminClient(null, { code: 'PGRST116' } as unknown as Error))

      // Act
      const request = createMockRequest()
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.settings.name).toBe('사용자')
      expect(data.settings.email).toBe('test@example.com') // from auth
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

describe('PUT /api/mypage/settings', () => {
  const createMockRequest = (body: Record<string, unknown>): NextRequest => {
    return new NextRequest('http://localhost:3000/api/mypage/settings', {
      method: 'PUT',
      body: JSON.stringify(body),
    }) as unknown as NextRequest
  }

  const createMockAdminClient = (updateError: Error | null = null) => ({
    from: jest.fn().mockReturnValue({
      update: jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({
          error: updateError,
        }),
      }),
    }),
  })

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('인증 성공', () => {
    it('should update settings successfully', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: mockSupabase })
      )
      mockCreateAdminClient.mockReturnValue(createMockAdminClient())

      // Act
      const request = createMockRequest({
        phone: '01087654321',
        notifications: { smsEnabled: false },
      })
      const response = await PUT(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.message).toBe('설정이 변경되었습니다')
    })

    it('should return success when no changes provided', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: mockSupabase })
      )
      mockCreateAdminClient.mockReturnValue(createMockAdminClient())

      // Act
      const request = createMockRequest({})
      const response = await PUT(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.message).toBe('변경할 설정이 없습니다')
    })
  })

  describe('인증 실패', () => {
    it('should return 401 when not authenticated', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.err(new UnauthorizedError('로그인이 필요합니다'))
      )

      // Act
      const request = createMockRequest({ phone: '01012345678' })
      const response = await PUT(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })
  })

  describe('유효성 검사', () => {
    it('should return 400 for invalid phone number', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: mockSupabase })
      )

      // Act
      const request = createMockRequest({ phone: '1234' })
      const response = await PUT(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('올바른 전화번호 형식')
    })

    it('should accept valid phone number', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: mockSupabase })
      )
      mockCreateAdminClient.mockReturnValue(createMockAdminClient())

      // Act
      const request = createMockRequest({ phone: '01012345678' })
      const response = await PUT(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
    })
  })

  describe('에러 처리', () => {
    it('should return 500 when database update fails', async () => {
      // Arrange
      mockAuthenticateUser.mockResolvedValue(
        Result.ok({ user: mockUser, supabase: mockSupabase })
      )
      mockCreateAdminClient.mockReturnValue(
        createMockAdminClient(new Error('DB Error'))
      )

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const request = createMockRequest({ phone: '01012345678' })
      const response = await PUT(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('설정 변경에 실패했습니다')
    })

    it('should return 500 on unexpected error', async () => {
      // Arrange
      mockAuthenticateUser.mockRejectedValue(new Error('Unexpected error'))

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const request = createMockRequest({ phone: '01012345678' })
      const response = await PUT(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('Internal server error')
    })
  })
})
