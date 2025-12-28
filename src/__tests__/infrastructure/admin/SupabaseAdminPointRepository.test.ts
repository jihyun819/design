/**
 * SupabaseAdminPointRepository 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { SupabaseAdminPointRepository, AdminPointUser, AdminPointStats } from '@/infrastructure/admin/SupabaseAdminPointRepository'
import { SupabaseClient } from '@supabase/supabase-js'
import { InfrastructureError } from '@/domain/errors'

describe('SupabaseAdminPointRepository', () => {
  // Mocks
  let mockSupabase: jest.Mocked<SupabaseClient>
  let repository: SupabaseAdminPointRepository

  // Mock data
  const mockProfiles = [
    {
      id: 'user-1',
      email: 'user1@example.com',
      name: '사용자1',
      phone: '010-1234-5678',
      point_balance: 5000,
      created_at: '2024-01-01T00:00:00Z',
    },
    {
      id: 'user-2',
      email: 'user2@example.com',
      name: '사용자2',
      phone: '010-8765-4321',
      point_balance: 3000,
      created_at: '2024-01-15T00:00:00Z',
    },
  ]

  const mockTransactions = [
    { user_id: 'user-1', amount: 2000 },
    { user_id: 'user-1', amount: 3000 },
    { user_id: 'user-1', amount: -500 },
    { user_id: 'user-2', amount: 3000 },
  ]

  beforeEach(() => {
    // Create mock Supabase client with chaining support
    const createMockQueryBuilder = (data: unknown, error: Error | null = null) => {
      const builder = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        then: jest.fn((resolve) => resolve({ data, error })),
      }
      // Make it thenable (Promise-like)
      return Object.assign(builder, {
        [Symbol.toStringTag]: 'Promise',
      })
    }

    mockSupabase = {
      from: jest.fn(),
    } as unknown as jest.Mocked<SupabaseClient>

    repository = new SupabaseAdminPointRepository(mockSupabase)
  })

  describe('getAllUsersWithPoints', () => {
    it('should return users with point statistics', async () => {
      // Arrange
      const profilesQuery = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({ data: mockProfiles, error: null }),
      }
      const transactionsQuery = {
        select: jest.fn().mockResolvedValue({ data: mockTransactions, error: null }),
      }

      mockSupabase.from = jest.fn().mockImplementation((table: string) => {
        if (table === 'profiles') return profilesQuery
        if (table === 'point_transactions') return transactionsQuery
        return null
      })

      // Act
      const result = await repository.getAllUsersWithPoints()

      // Assert
      expect(result.isOk()).toBe(true)
      const { users, stats } = result.getValue()

      expect(users).toHaveLength(2)
      expect(users[0].id).toBe('user-1')
      expect(users[0].pointBalance).toBe(5000)
    })

    it('should calculate totalEarned and totalSpent correctly', async () => {
      // Arrange
      const profilesQuery = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({ data: mockProfiles, error: null }),
      }
      const transactionsQuery = {
        select: jest.fn().mockResolvedValue({ data: mockTransactions, error: null }),
      }

      mockSupabase.from = jest.fn().mockImplementation((table: string) => {
        if (table === 'profiles') return profilesQuery
        if (table === 'point_transactions') return transactionsQuery
        return null
      })

      // Act
      const result = await repository.getAllUsersWithPoints()

      // Assert
      expect(result.isOk()).toBe(true)
      const { users } = result.getValue()

      // user-1: earned 5000 (2000 + 3000), spent 500
      const user1 = users.find(u => u.id === 'user-1')
      expect(user1?.totalEarned).toBe(5000)
      expect(user1?.totalSpent).toBe(500)

      // user-2: earned 3000, spent 0
      const user2 = users.find(u => u.id === 'user-2')
      expect(user2?.totalEarned).toBe(3000)
      expect(user2?.totalSpent).toBe(0)
    })

    it('should calculate stats correctly', async () => {
      // Arrange
      const profilesQuery = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({ data: mockProfiles, error: null }),
      }
      const transactionsQuery = {
        select: jest.fn().mockResolvedValue({ data: mockTransactions, error: null }),
      }

      mockSupabase.from = jest.fn().mockImplementation((table: string) => {
        if (table === 'profiles') return profilesQuery
        if (table === 'point_transactions') return transactionsQuery
        return null
      })

      // Act
      const result = await repository.getAllUsersWithPoints()

      // Assert
      expect(result.isOk()).toBe(true)
      const { stats } = result.getValue()

      expect(stats.totalUsers).toBe(2)
      expect(stats.totalPoints).toBe(8000) // 5000 + 3000
      expect(stats.totalTransactions).toBe(4)
    })

    it('should return Err when profiles query fails', async () => {
      // Arrange
      const profilesQuery = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Database error' }
        }),
      }

      mockSupabase.from = jest.fn().mockReturnValue(profilesQuery)

      // Act
      const result = await repository.getAllUsersWithPoints()

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(InfrastructureError)
    })

    it('should return Err when transactions query fails', async () => {
      // Arrange
      const profilesQuery = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({ data: mockProfiles, error: null }),
      }
      const transactionsQuery = {
        select: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Transaction query failed' }
        }),
      }

      mockSupabase.from = jest.fn().mockImplementation((table: string) => {
        if (table === 'profiles') return profilesQuery
        if (table === 'point_transactions') return transactionsQuery
        return null
      })

      // Act
      const result = await repository.getAllUsersWithPoints()

      // Assert
      expect(result.isErr()).toBe(true)
      expect(result.getError()).toBeInstanceOf(InfrastructureError)
    })

    it('should handle empty results', async () => {
      // Arrange
      const profilesQuery = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({ data: [], error: null }),
      }
      const transactionsQuery = {
        select: jest.fn().mockResolvedValue({ data: [], error: null }),
      }

      mockSupabase.from = jest.fn().mockImplementation((table: string) => {
        if (table === 'profiles') return profilesQuery
        if (table === 'point_transactions') return transactionsQuery
        return null
      })

      // Act
      const result = await repository.getAllUsersWithPoints()

      // Assert
      expect(result.isOk()).toBe(true)
      const { users, stats } = result.getValue()

      expect(users).toHaveLength(0)
      expect(stats.totalUsers).toBe(0)
      expect(stats.totalPoints).toBe(0)
      expect(stats.totalTransactions).toBe(0)
    })

    it('should handle null data gracefully', async () => {
      // Arrange
      const profilesQuery = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({ data: null, error: null }),
      }
      const transactionsQuery = {
        select: jest.fn().mockResolvedValue({ data: null, error: null }),
      }

      mockSupabase.from = jest.fn().mockImplementation((table: string) => {
        if (table === 'profiles') return profilesQuery
        if (table === 'point_transactions') return transactionsQuery
        return null
      })

      // Act
      const result = await repository.getAllUsersWithPoints()

      // Assert
      expect(result.isOk()).toBe(true)
      const { users, stats } = result.getValue()
      expect(users).toHaveLength(0)
    })
  })

  describe('type safety', () => {
    it('should return AdminPointUser with correct types', async () => {
      // Arrange
      const profilesQuery = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({ data: mockProfiles, error: null }),
      }
      const transactionsQuery = {
        select: jest.fn().mockResolvedValue({ data: mockTransactions, error: null }),
      }

      mockSupabase.from = jest.fn().mockImplementation((table: string) => {
        if (table === 'profiles') return profilesQuery
        if (table === 'point_transactions') return transactionsQuery
        return null
      })

      // Act
      const result = await repository.getAllUsersWithPoints()

      // Assert
      expect(result.isOk()).toBe(true)
      const { users } = result.getValue()

      const user: AdminPointUser = users[0]
      expect(typeof user.id).toBe('string')
      expect(typeof user.email).toBe('string')
      expect(typeof user.name).toBe('string')
      expect(typeof user.phone).toBe('string')
      expect(typeof user.pointBalance).toBe('number')
      expect(typeof user.totalEarned).toBe('number')
      expect(typeof user.totalSpent).toBe('number')
      expect(user.createdAt).toBeInstanceOf(Date)
    })
  })
})
