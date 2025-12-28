/**
 * Admin Users API Integration Tests
 *
 * P2 Priority Tests:
 * - User list with payment/report statistics
 * - User data formatting
 * - Error handling
 */

// Mock configuration
const mockCreateServiceRoleClient = jest.fn()
const mockCheckAdminAuth = jest.fn()

jest.mock('@/lib/supabase/storage', () => ({
  createServiceRoleClient: () => mockCreateServiceRoleClient(),
}))

jest.mock('@/lib/admin', () => ({
  checkAdminAuth: () => mockCheckAdminAuth(),
}))

// Mock NextRequest and NextResponse
jest.mock('next/server', () => {
  class MockNextRequest {
    url: string
    method: string
    headers: Map<string, string>

    constructor(input: string | URL, init?: { method?: string }) {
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

import { NextRequest } from 'next/server'

// Test Data
const mockUser = {
  id: 'user-123',
  email: 'test@example.com',
  name: 'Test User',
  created_at: '2024-01-15T10:00:00Z',
  payments: [
    { id: 'pay-1', amount: 29000, status: 'completed' },
    { id: 'pay-2', amount: 39000, status: 'completed' },
    { id: 'pay-3', amount: 29000, status: 'failed' },
  ],
  reports: [
    {
      id: 'report-1',
      status: 'completed',
      content: {
        l3_result: {
          strength: { level: 'strong' },
        },
      },
      created_at: '2024-01-15T10:00:00Z',
    },
    {
      id: 'report-2',
      status: 'pending',
      content: null,
      created_at: '2024-01-14T10:00:00Z',
    },
  ],
}

describe('Admin Users API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/admin/users', () => {
    it('should return users list with statistics when authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: [mockUser],
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/users')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.users).toHaveLength(1)
      expect(data.users[0].id).toBe('user-123')
    })

    it('should return 401 when not authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: false, error: 'Unauthorized' })

      // Act
      const { GET } = await import('../../users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/users')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should calculate total_payments correctly (only completed)', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: [mockUser],
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/users')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      // Only 2 completed payments out of 3
      expect(data.users[0].total_payments).toBe(2)
    })

    it('should calculate total_amount correctly (only completed)', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: [mockUser],
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/users')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      // 29000 + 39000 = 68000 (failed payment excluded)
      expect(data.users[0].total_amount).toBe(68000)
    })

    it('should count total_reports correctly', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: [mockUser],
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/users')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.users[0].total_reports).toBe(2)
    })

    it('should extract saju_type from completed reports', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: [mockUser],
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/users')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.users[0].saju_type).toBe('strong')
    })

    it('should handle user without payments', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const userWithoutPayments = {
        ...mockUser,
        payments: [],
      }

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: [userWithoutPayments],
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/users')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.users[0].total_payments).toBe(0)
      expect(data.users[0].total_amount).toBe(0)
    })

    it('should handle user without reports', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const userWithoutReports = {
        ...mockUser,
        reports: [],
      }

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: [userWithoutReports],
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/users')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.users[0].total_reports).toBe(0)
      expect(data.users[0].saju_type).toBeUndefined()
    })

    it('should handle user without name', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const userWithoutName = {
        ...mockUser,
        name: null,
      }

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: [userWithoutName],
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/users')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.users[0].name).toBe('이름 없음')
    })

    it('should handle database error gracefully', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: null,
            error: { message: 'Database connection error' },
          }),
        }),
      })

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const { GET } = await import('../../users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/users')
      const response = await GET(request, {})
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toContain('Failed to fetch users')
    })

    it('should order users by created_at descending', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockOrder = jest.fn().mockResolvedValue({
        data: [],
        error: null,
      })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: mockOrder,
        }),
      })

      // Act
      const { GET } = await import('../../users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/users')
      await GET(request, {})

      // Assert
      expect(mockOrder).toHaveBeenCalledWith('created_at', { ascending: false })
    })

    it('should handle multiple users correctly', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const users = [
        mockUser,
        {
          ...mockUser,
          id: 'user-456',
          email: 'user2@example.com',
          name: 'User Two',
          payments: [],
          reports: [],
        },
      ]

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: users,
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/users')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.users).toHaveLength(2)
      expect(data.users[0].id).toBe('user-123')
      expect(data.users[1].id).toBe('user-456')
    })
  })
})
