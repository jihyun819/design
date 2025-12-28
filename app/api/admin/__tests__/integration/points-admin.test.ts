/**
 * Admin Points API Integration Tests
 *
 * P3 Priority Tests:
 * - POST /api/admin/points/grant (포인트 지급/회수)
 * - GET /api/admin/points/transactions (거래 내역 조회)
 * - GET /api/admin/points/users (포인트 보유 사용자 조회)
 */

import { Result } from '@/shared/result'

// Mock 설정
const mockCreateServiceRoleClient = jest.fn()
const mockCheckAdminAuth = jest.fn()
const mockCreateAdminGrantPointsUseCase = jest.fn()
const mockCreateAdminDeductPointsUseCase = jest.fn()
const mockCreateAdminPointRepository = jest.fn()

jest.mock('@/lib/supabase/storage', () => ({
  createServiceRoleClient: () => mockCreateServiceRoleClient(),
}))

jest.mock('@/lib/admin', () => ({
  checkAdminAuth: () => mockCheckAdminAuth(),
}))

jest.mock('@/infrastructure/admin', () => ({
  createAdminGrantPointsUseCase: () => mockCreateAdminGrantPointsUseCase(),
  createAdminDeductPointsUseCase: () => mockCreateAdminDeductPointsUseCase(),
  createAdminPointRepository: () => mockCreateAdminPointRepository(),
}))

jest.mock('next/cache', () => ({
  revalidatePath: jest.fn(),
}))

// Mock NextRequest and NextResponse
jest.mock('next/server', () => {
  class MockNextRequest {
    url: string
    method: string
    headers: Map<string, string>
    private _body: unknown

    constructor(input: string | URL, init?: { method?: string; body?: string; headers?: Record<string, string> }) {
      this.url = typeof input === 'string' ? input : input.toString()
      this.method = init?.method || 'GET'
      this.headers = new Map(Object.entries(init?.headers || {}))
      this._body = init?.body ? JSON.parse(init.body) : null
    }

    async json() {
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

import { NextRequest } from 'next/server'
import {
  createMockPointUser,
  createMockPointTransaction,
  createMockProfile,
  createMockList,
} from '../utils/test-factories'

// 테스트 데이터
const mockUser = createMockPointUser({
  id: 'user-123',
  email: 'test@example.com',
  name: '테스트 사용자',
  point_balance: 10000,
})

describe('Admin Points Grant API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('POST /api/admin/points/grant (지급)', () => {
    it('should grant points with valid input', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Mock user exists
      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: { ...mockUser, point_balance: 10000 },
            error: null,
          }),
        }),
      })

      // Mock use case
      const mockExecute = jest.fn().mockResolvedValue(
        Result.ok({
          transactionId: 'tx-123',
          newBalance: 15000,
        })
      )
      mockCreateAdminGrantPointsUseCase.mockReturnValue({ execute: mockExecute })

      // Act
      const { POST } = await import('../../points/grant/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/grant', {
        method: 'POST',
        body: JSON.stringify({
          user_id: 'user-123',
          amount: 5000,
          reason: '이벤트 당첨',
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.new_balance).toBe(15000)
      expect(data.message).toContain('5000P 지급')
    })

    it('should return 400 when user_id is missing', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Act
      const { POST } = await import('../../points/grant/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/grant', {
        method: 'POST',
        body: JSON.stringify({
          amount: 5000,
          reason: '테스트',
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('사용자')
    })

    it('should return 400 when amount is zero or negative', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Act
      const { POST } = await import('../../points/grant/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/grant', {
        method: 'POST',
        body: JSON.stringify({
          user_id: 'user-123',
          amount: 0,
          reason: '테스트',
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('금액')
    })

    it('should return 400 when reason is empty', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Act
      const { POST } = await import('../../points/grant/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/grant', {
        method: 'POST',
        body: JSON.stringify({
          user_id: 'user-123',
          amount: 5000,
          reason: '',
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('사유')
    })

    it('should return 404 when user not found', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: { code: 'PGRST116', message: 'Not found' },
          }),
        }),
      })

      // Act
      const { POST } = await import('../../points/grant/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/grant', {
        method: 'POST',
        body: JSON.stringify({
          user_id: 'nonexistent',
          amount: 5000,
          reason: '테스트',
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(404)
      expect(data.error).toContain('사용자를 찾을 수 없습니다')
    })

    it('should return 401 when not authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: false, error: 'Unauthorized' })

      // Act
      const { POST } = await import('../../points/grant/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/grant', {
        method: 'POST',
        body: JSON.stringify({
          user_id: 'user-123',
          amount: 5000,
          reason: '테스트',
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })
  })

  describe('POST /api/admin/points/grant (회수)', () => {
    it('should deduct points with is_deduction=true', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: { ...mockUser, point_balance: 10000 },
            error: null,
          }),
        }),
      })

      const mockExecute = jest.fn().mockResolvedValue(
        Result.ok({
          transactionId: 'tx-456',
          newBalance: 7000,
        })
      )
      mockCreateAdminDeductPointsUseCase.mockReturnValue({ execute: mockExecute })

      // Act
      const { POST } = await import('../../points/grant/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/grant', {
        method: 'POST',
        body: JSON.stringify({
          user_id: 'user-123',
          amount: 3000,
          reason: '오류 수정',
          is_deduction: true,
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.new_balance).toBe(7000)
      expect(data.message).toContain('회수')
    })

    it('should return 400 when insufficient balance for deduction', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: { ...mockUser, point_balance: 1000 },
            error: null,
          }),
        }),
      })

      // Act
      const { POST } = await import('../../points/grant/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/grant', {
        method: 'POST',
        body: JSON.stringify({
          user_id: 'user-123',
          amount: 5000,
          reason: '회수',
          is_deduction: true,
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('잔액')
    })
  })
})

describe('Admin Points Transactions API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/admin/points/transactions', () => {
    it('should return transactions list with pagination', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockTransactions = createMockList((idx) =>
        createMockPointTransaction({
          id: `tx-${idx}`,
          user_id: `user-${idx}`,
          amount: 1000 * (idx + 1),
        }),
        5
      )

      // Add profiles join data
      const transactionsWithProfiles = mockTransactions.map((tx) => ({
        ...tx,
        profiles: { name: '테스트 사용자', email: 'test@example.com' },
      }))

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          gte: jest.fn().mockReturnThis(),
          lte: jest.fn().mockReturnThis(),
          range: jest.fn().mockResolvedValue({
            data: transactionsWithProfiles,
            error: null,
            count: 5,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../points/transactions/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/transactions?page=1&limit=20')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.transactions).toHaveLength(5)
      expect(data.pagination).toBeDefined()
      expect(data.pagination.page).toBe(1)
      expect(data.pagination.total).toBe(5)
    })

    it('should filter by user_id when provided', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockEq = jest.fn().mockReturnThis()

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockReturnThis(),
          eq: mockEq,
          gte: jest.fn().mockReturnThis(),
          lte: jest.fn().mockReturnThis(),
          range: jest.fn().mockResolvedValue({
            data: [],
            error: null,
            count: 0,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../points/transactions/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/transactions?user_id=user-123')
      const response = await GET(request)

      // Assert
      expect(response.status).toBe(200)
      expect(mockEq).toHaveBeenCalledWith('user_id', 'user-123')
    })

    it('should filter by transaction_type when provided', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockEq = jest.fn().mockReturnThis()

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockReturnThis(),
          eq: mockEq,
          gte: jest.fn().mockReturnThis(),
          lte: jest.fn().mockReturnThis(),
          range: jest.fn().mockResolvedValue({
            data: [],
            error: null,
            count: 0,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../points/transactions/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/transactions?type=admin_grant')
      const response = await GET(request)

      // Assert
      expect(response.status).toBe(200)
      expect(mockEq).toHaveBeenCalledWith('transaction_type', 'admin_grant')
    })

    it('should filter by date range when provided', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockGte = jest.fn().mockReturnThis()
      const mockLte = jest.fn().mockReturnThis()

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          gte: mockGte,
          lte: mockLte,
          range: jest.fn().mockResolvedValue({
            data: [],
            error: null,
            count: 0,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../points/transactions/route')
      const request = new NextRequest(
        'http://localhost:3000/api/admin/points/transactions?date_from=2024-01-01&date_to=2024-01-31'
      )
      const response = await GET(request)

      // Assert
      expect(response.status).toBe(200)
      expect(mockGte).toHaveBeenCalledWith('created_at', '2024-01-01')
      expect(mockLte).toHaveBeenCalledWith('created_at', '2024-01-31T23:59:59.999Z')
    })

    it('should return 500 when database error occurs', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          gte: jest.fn().mockReturnThis(),
          lte: jest.fn().mockReturnThis(),
          range: jest.fn().mockResolvedValue({
            data: null,
            error: { message: 'Database error' },
            count: null,
          }),
        }),
      })

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const { GET } = await import('../../points/transactions/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/transactions')
      const response = await GET(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toContain('Failed to fetch')
    })

    it('should return 401 when not authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: false, error: 'Unauthorized' })

      // Act
      const { GET } = await import('../../points/transactions/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/transactions')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })
  })
})

describe('Admin Points Users API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/admin/points/users', () => {
    it('should return users with points and stats', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockUsers = [
        {
          id: 'user-1',
          email: 'user1@example.com',
          name: '사용자1',
          phone: '010-1111-1111',
          pointBalance: 15000,
          totalEarned: 20000,
          totalSpent: 5000,
          createdAt: new Date(),
        },
        {
          id: 'user-2',
          email: 'user2@example.com',
          name: '사용자2',
          phone: '010-2222-2222',
          pointBalance: 5000,
          totalEarned: 10000,
          totalSpent: 5000,
          createdAt: new Date(),
        },
      ]

      const mockStats = {
        totalPoints: 20000,
        usersWithPoints: 2,
      }

      mockCreateAdminPointRepository.mockResolvedValue({
        getAllUsersWithPoints: jest.fn().mockResolvedValue(
          Result.ok({
            users: mockUsers,
            stats: mockStats,
          })
        ),
      })

      // Act
      const { GET } = await import('../../points/users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/users')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.users).toHaveLength(2)
      expect(data.stats).toBeDefined()
      expect(data.stats.total_points_balance).toBe(20000)
    })

    it('should format user data correctly', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockUsers = [
        {
          id: 'user-1',
          email: 'user1@example.com',
          name: '테스트',
          phone: '010-1234-5678',
          pointBalance: 10000,
          totalEarned: 15000,
          totalSpent: 5000,
          createdAt: new Date('2024-01-15T10:00:00Z'),
        },
      ]

      mockCreateAdminPointRepository.mockResolvedValue({
        getAllUsersWithPoints: jest.fn().mockResolvedValue(
          Result.ok({
            users: mockUsers,
            stats: { totalPoints: 10000, usersWithPoints: 1 },
          })
        ),
      })

      // Act
      const { GET } = await import('../../points/users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/users')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      const user = data.users[0]
      expect(user.id).toBe('user-1')
      expect(user.email).toBe('user1@example.com')
      expect(user.point_balance).toBe(10000)
      expect(user.total_earned).toBe(15000)
      expect(user.total_used).toBe(5000)
    })

    it('should return 500 when repository error occurs', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateAdminPointRepository.mockResolvedValue({
        getAllUsersWithPoints: jest.fn().mockResolvedValue(
          Result.err(new Error('Repository error'))
        ),
      })

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const { GET } = await import('../../points/users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/users')
      const response = await GET(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toContain('Failed to fetch')
    })

    it('should return 401 when not authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: false, error: 'Unauthorized' })

      // Act
      const { GET } = await import('../../points/users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/users')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should calculate stats correctly', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockUsers = [
        { id: 'u1', email: 'a@a.com', name: 'A', phone: null, pointBalance: 5000, totalEarned: 10000, totalSpent: 5000, createdAt: new Date() },
        { id: 'u2', email: 'b@b.com', name: 'B', phone: null, pointBalance: 0, totalEarned: 3000, totalSpent: 3000, createdAt: new Date() },
        { id: 'u3', email: 'c@c.com', name: 'C', phone: null, pointBalance: 2000, totalEarned: 2000, totalSpent: 0, createdAt: new Date() },
      ]

      mockCreateAdminPointRepository.mockResolvedValue({
        getAllUsersWithPoints: jest.fn().mockResolvedValue(
          Result.ok({
            users: mockUsers,
            stats: { totalPoints: 7000, usersWithPoints: 2 },
          })
        ),
      })

      // Act
      const { GET } = await import('../../points/users/route')
      const request = new NextRequest('http://localhost:3000/api/admin/points/users')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.stats.total_points_issued).toBe(15000) // 10000 + 3000 + 2000
      expect(data.stats.total_points_used).toBe(8000) // 5000 + 3000 + 0
      expect(data.stats.total_points_balance).toBe(7000)
      expect(data.stats.users_with_points).toBe(2) // only u1 and u3 have balance > 0
    })
  })
})
