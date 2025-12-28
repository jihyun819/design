/**
 * Admin Settings API Integration Tests
 *
 * P2 Priority Tests:
 * - General settings (timer, review validation)
 * - Floating banner settings
 * - Landing stats settings
 * - Keyword rules settings
 */

// Mock configuration
const mockCreateServiceRoleClient = jest.fn()
const mockCreateServerSupabaseClient = jest.fn()
const mockCheckAdminAuth = jest.fn()

jest.mock('@/lib/supabase/storage', () => ({
  createServiceRoleClient: () => mockCreateServiceRoleClient(),
}))

jest.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: () => mockCreateServerSupabaseClient(),
}))

jest.mock('@/lib/admin', () => ({
  checkAdminAuth: () => mockCheckAdminAuth(),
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

    constructor(input: string | URL, init?: { method?: string; body?: string }) {
      this.url = typeof input === 'string' ? input : input.toString()
      this.method = init?.method || 'GET'
      this.headers = new Map()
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

describe('Admin Settings API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/admin/settings', () => {
    it('should return settings when authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockSettings = [
        {
          setting_key: 'timer_settings',
          setting_value: { duration_minutes: 60, end_time: null },
        },
        {
          setting_key: 'review_validation_rules',
          setting_value: [{ keyword: 'test', required: true }],
        },
      ]

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          in: jest.fn().mockResolvedValue({
            data: mockSettings,
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../settings/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.settings.timer_duration_minutes).toBe(60)
    })

    it('should return 401 when not authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: false, error: 'Unauthorized' })

      // Act
      const { GET } = await import('../../settings/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should return default values when settings not found', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          in: jest.fn().mockResolvedValue({
            data: [],
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../settings/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.settings.timer_duration_minutes).toBe(60) // default
    })
  })

  describe('PUT /api/admin/settings', () => {
    it('should update timer settings', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          upsert: jest.fn().mockResolvedValue({ error: null }),
        }),
      })

      // Act
      const { PUT } = await import('../../settings/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          timer_duration_minutes: 90,
          timer_end_time: '2024-01-15T12:00:00Z',
        }),
      })
      const response = await PUT(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
    })

    it('should update review validation rules', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          upsert: jest.fn().mockResolvedValue({ error: null }),
        }),
      })

      // Act
      const { PUT } = await import('../../settings/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          review_validation_rules: [
            { keyword: 'saju', required: true },
            { keyword: 'luckyberry', required: true },
          ],
        }),
      })
      const response = await PUT(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
    })

    it('should handle database error', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          upsert: jest.fn().mockResolvedValue({
            error: { message: 'Database error' },
          }),
        }),
      })

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const { PUT } = await import('../../settings/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          timer_duration_minutes: 90,
        }),
      })
      const response = await PUT(request, {})
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toContain('Failed to update')
    })
  })
})

describe('Admin Floating Banner Settings API', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/admin/settings/floating-banner', () => {
    it('should return floating banner settings', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockSettings = {
        is_enabled: true,
        featured_category_id: 'cat-1',
        banner_text: 'Special Offer!',
      }

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: { setting_value: mockSettings },
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../settings/floating-banner/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings/floating-banner')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.settings.is_enabled).toBe(true)
      expect(data.settings.banner_text).toBe('Special Offer!')
    })

    it('should return default settings when not found', async () => {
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
      const { GET } = await import('../../settings/floating-banner/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings/floating-banner')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.settings.is_enabled).toBe(true) // default
      expect(data.settings.featured_category_id).toBeNull()
    })
  })

  describe('PUT /api/admin/settings/floating-banner', () => {
    it('should update floating banner settings', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          upsert: jest.fn().mockResolvedValue({ error: null }),
        }),
      })

      // Act
      const { PUT } = await import('../../settings/floating-banner/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings/floating-banner', {
        method: 'PUT',
        body: JSON.stringify({
          is_enabled: false,
          featured_category_id: 'cat-2',
          banner_text: 'New Offer!',
        }),
      })
      const response = await PUT(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.settings.is_enabled).toBe(false)
    })
  })
})

describe('Admin Landing Stats Settings API', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/admin/settings/landing-stats', () => {
    it('should return landing stats', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockStats = {
        total_users: 5000,
        average_rating: 4.9,
        satisfaction_rate: 98,
        remaining_slots: 50,
        total_slots: 500,
        purchased_count: 450,
        average_generation_time: '3 min',
        experience_years: 20,
      }

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: { setting_value: mockStats },
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../settings/landing-stats/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings/landing-stats')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.data.total_users).toBe(5000)
      expect(data.data.average_rating).toBe(4.9)
    })

    it('should return default stats when not found', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServerSupabaseClient.mockResolvedValue({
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
      const { GET } = await import('../../settings/landing-stats/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings/landing-stats')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.data.total_users).toBe(2847) // default value
    })
  })

  describe('PUT /api/admin/settings/landing-stats', () => {
    it('should update landing stats', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: { setting_value: {} },
            error: null,
          }),
          upsert: jest.fn().mockResolvedValue({ error: null }),
        }),
      })

      // Act
      const { PUT } = await import('../../settings/landing-stats/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings/landing-stats', {
        method: 'PUT',
        body: JSON.stringify({
          total_users: 6000,
          average_rating: 4.9,
        }),
      })
      const response = await PUT(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
    })

    it('should return 400 for invalid average_rating', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Act
      const { PUT } = await import('../../settings/landing-stats/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings/landing-stats', {
        method: 'PUT',
        body: JSON.stringify({
          average_rating: 6, // Invalid: should be 0-5
        }),
      })
      const response = await PUT(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('0~5')
    })

    it('should return 400 for invalid satisfaction_rate', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Act
      const { PUT } = await import('../../settings/landing-stats/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings/landing-stats', {
        method: 'PUT',
        body: JSON.stringify({
          satisfaction_rate: 150, // Invalid: should be 0-100
        }),
      })
      const response = await PUT(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('0~100')
    })
  })
})

describe('Admin Keyword Rules Settings API', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/admin/settings/keyword-rules', () => {
    it('should return keyword rules', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockRules = {
        rules: [
          { keyword: 'luckyberry', required: true },
          { keyword: 'saju', required: true },
        ],
        pass_criteria: 'all_required',
      }

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: { setting_value: mockRules },
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../settings/keyword-rules/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings/keyword-rules')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.rules).toHaveLength(2)
      expect(data.pass_criteria).toBe('all_required')
    })

    it('should return empty rules when not found', async () => {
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
      const { GET } = await import('../../settings/keyword-rules/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings/keyword-rules')
      const response = await GET(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.rules).toEqual([])
      expect(data.pass_criteria).toBe('all_required')
    })
  })

  describe('PUT /api/admin/settings/keyword-rules', () => {
    it('should update keyword rules', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          upsert: jest.fn().mockResolvedValue({ error: null }),
        }),
      })

      // Act
      const { PUT } = await import('../../settings/keyword-rules/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings/keyword-rules', {
        method: 'PUT',
        body: JSON.stringify({
          rules: [
            { keyword: 'luckyberry', required: true },
            { keyword: 'saju', required: false },
          ],
          pass_criteria: 'any_one',
        }),
      })
      const response = await PUT(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
    })

    it('should return 400 when rules is not an array', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Act
      const { PUT } = await import('../../settings/keyword-rules/route')
      const request = new NextRequest('http://localhost:3000/api/admin/settings/keyword-rules', {
        method: 'PUT',
        body: JSON.stringify({
          rules: 'not-an-array',
        }),
      })
      const response = await PUT(request, {})
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('array')
    })
  })
})
