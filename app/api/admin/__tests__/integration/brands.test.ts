/**
 * Admin Brands API Integration Tests
 *
 * P3 Priority Tests:
 * - GET /api/admin/brands (브랜드 목록 조회)
 * - POST /api/admin/brands (브랜드 생성)
 * - PUT /api/admin/brands/[id] (브랜드 수정)
 * - DELETE /api/admin/brands/[id] (브랜드 삭제 - soft delete)
 * - POST /api/admin/brands/sync (기프티쇼 브랜드 동기화)
 * - GET /api/admin/brands/sync (동기화 로그 조회)
 */

// Mock 설정
const mockCreateServerSupabaseClient = jest.fn()
const mockCheckAdminAuth = jest.fn()
const mockGetGiftishowBrands = jest.fn()
const mockGetGiftishowProducts = jest.fn()

jest.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: () => mockCreateServerSupabaseClient(),
}))

jest.mock('@/lib/admin', () => ({
  checkAdminAuth: () => mockCheckAdminAuth(),
}))

jest.mock('@/lib/apis/giftishowClient', () => ({
  getGiftishowBrands: () => mockGetGiftishowBrands(),
  getGiftishowProducts: () => mockGetGiftishowProducts(),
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
import { createMockBrand, createMockBrandSyncLog, VALID_BRAND_CATEGORIES } from '../utils/test-factories'

// 테스트 데이터
const mockBrand = createMockBrand({
  id: 'brand-123',
  brand_name: '스타벅스',
  brand_code: 'SBK',
  category: 'coffee',
})

describe('Admin Brands API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/admin/brands', () => {
    it('should return brands list when authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockBrands = [
        mockBrand,
        createMockBrand({ id: 'brand-456', brand_name: '투썸플레이스', category: 'coffee' }),
      ]

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockReturnThis(),
          eq: jest.fn().mockResolvedValue({
            data: mockBrands,
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../brands/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.brands).toHaveLength(2)
      expect(data.total).toBe(2)
    })

    it('should filter by category when provided', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Build a query builder that supports chaining
      const mockQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        eq: jest.fn().mockImplementation(function(this: typeof mockQueryBuilder) {
          return this
        }),
        then: jest.fn().mockImplementation((resolve) => resolve({
          data: [mockBrand],
          error: null,
        })),
      }
      // Make eq return this for chaining
      mockQueryBuilder.eq.mockReturnValue(mockQueryBuilder)

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue(mockQueryBuilder),
      })

      // Act
      const { GET } = await import('../../brands/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands?category=coffee')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(mockQueryBuilder.eq).toHaveBeenCalledWith('category', 'coffee')
      expect(data.brands).toHaveLength(1)
    })

    it('should include inactive brands when showInactive=true', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockBrands = [
        createMockBrand({ is_active: false }),
        createMockBrand({ is_active: true }),
      ]

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: mockBrands,
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../brands/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands?showInactive=true')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.brands).toHaveLength(2)
    })

    it('should return 401 when not authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: false, error: 'Unauthorized' })

      // Act
      const { GET } = await import('../../brands/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should return category stats', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockBrands = [
        createMockBrand({ category: 'coffee' }),
        createMockBrand({ category: 'coffee' }),
        createMockBrand({ category: 'chicken' }),
      ]

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockReturnThis(),
          eq: jest.fn().mockResolvedValue({
            data: mockBrands,
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../brands/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.stats).toBeDefined()
      expect(data.stats.coffee).toBe(2)
      expect(data.stats.chicken).toBe(1)
    })
  })

  describe('POST /api/admin/brands', () => {
    it('should create brand with valid input', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const newBrand = createMockBrand({ brand_name: '신규 브랜드' })

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          insert: jest.fn().mockReturnThis(),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: newBrand,
            error: null,
          }),
        }),
      })

      // Act
      const { POST } = await import('../../brands/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands', {
        method: 'POST',
        body: JSON.stringify({
          brand_name: '신규 브랜드',
          category: 'coffee',
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.brand).toBeDefined()
    })

    it('should return 400 when brand_name is missing', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Act
      const { POST } = await import('../../brands/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands', {
        method: 'POST',
        body: JSON.stringify({
          category: 'coffee',
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('브랜드명')
    })

    it('should return 400 when category is invalid', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Act
      const { POST } = await import('../../brands/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands', {
        method: 'POST',
        body: JSON.stringify({
          brand_name: '테스트 브랜드',
          category: 'invalid_category',
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('카테고리')
    })

    it('should return 409 when brand already exists', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          insert: jest.fn().mockReturnThis(),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: { code: '23505', message: 'Duplicate key' },
          }),
        }),
      })

      // Act
      const { POST } = await import('../../brands/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands', {
        method: 'POST',
        body: JSON.stringify({
          brand_name: '스타벅스',
          category: 'coffee',
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(409)
      expect(data.error).toContain('이미 등록된')
    })
  })
})

describe('Admin Brands [id] API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('PUT /api/admin/brands/[id]', () => {
    it('should update brand with valid input', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const updatedBrand = createMockBrand({
        id: 'brand-123',
        brand_name: '수정된 브랜드',
        category: 'bakery',
      })

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          update: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: updatedBrand,
            error: null,
          }),
        }),
      })

      // Act
      const { PUT } = await import('../../brands/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands/brand-123', {
        method: 'PUT',
        body: JSON.stringify({
          brand_name: '수정된 브랜드',
          category: 'bakery',
          is_active: true,
        }),
      })
      // Note: withAdminAuth passes routeParams as second argument
      const response = await PUT(request, { params: Promise.resolve({ id: 'brand-123' }) })
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.brand.brand_name).toBe('수정된 브랜드')
    })

    it('should return 400 when brand_name is missing', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Act
      const { PUT } = await import('../../brands/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands/brand-123', {
        method: 'PUT',
        body: JSON.stringify({
          category: 'coffee',
          is_active: true,
        }),
      })
      const response = await PUT(request, { params: Promise.resolve({ id: 'brand-123' }) })
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('브랜드명')
    })

    it('should return 404 when brand not found', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          update: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      })

      // Act
      const { PUT } = await import('../../brands/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands/nonexistent', {
        method: 'PUT',
        body: JSON.stringify({
          brand_name: '테스트',
          category: 'coffee',
          is_active: true,
        }),
      })
      const response = await PUT(request, { params: Promise.resolve({ id: 'nonexistent' }) })
      const data = await response.json()

      // Assert
      expect(response.status).toBe(404)
      expect(data.error).toContain('찾을 수 없습니다')
    })

    it('should return 409 when duplicate brand name on update', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          update: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: { code: '23505', message: 'Duplicate key' },
          }),
        }),
      })

      // Act
      const { PUT } = await import('../../brands/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands/brand-123', {
        method: 'PUT',
        body: JSON.stringify({
          brand_name: '기존 브랜드명',
          category: 'coffee',
          is_active: true,
        }),
      })
      const response = await PUT(request, { params: Promise.resolve({ id: 'brand-123' }) })
      const data = await response.json()

      // Assert
      expect(response.status).toBe(409)
      expect(data.error).toContain('이미 등록된')
    })
  })

  describe('DELETE /api/admin/brands/[id]', () => {
    it('should soft delete brand (set is_active=false)', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const deactivatedBrand = createMockBrand({ is_active: false })

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          update: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: deactivatedBrand,
            error: null,
          }),
        }),
      })

      // Act
      const { DELETE } = await import('../../brands/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands/brand-123', {
        method: 'DELETE',
      })
      const response = await DELETE(request, { params: Promise.resolve({ id: 'brand-123' }) })
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.message).toContain('비활성화')
    })

    it('should return 404 when brand not found', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          update: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      })

      // Act
      const { DELETE } = await import('../../brands/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands/nonexistent', {
        method: 'DELETE',
      })
      const response = await DELETE(request, { params: Promise.resolve({ id: 'nonexistent' }) })
      const data = await response.json()

      // Assert
      expect(response.status).toBe(404)
      expect(data.error).toContain('찾을 수 없습니다')
    })

    it('should return 401 when not authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: false, error: 'Unauthorized' })

      // Act
      const { DELETE } = await import('../../brands/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands/brand-123', {
        method: 'DELETE',
      })
      const response = await DELETE(request, { params: Promise.resolve({ id: 'brand-123' }) })
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })
  })
})

describe('Admin Brands Sync API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('POST /api/admin/brands/sync', () => {
    it('should sync brands from Giftishow API', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Mock Giftishow API 응답
      mockGetGiftishowBrands.mockResolvedValue({
        success: true,
        brands: [
          { brandName: '스타벅스' },
          { brandName: '이디야' },
        ],
      })

      mockGetGiftishowProducts.mockResolvedValue({
        success: true,
        products: [
          { brandName: '메가커피' },
        ],
      })

      // Mock Supabase
      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockImplementation((table: string) => {
          if (table === 'brand_category_mappings') {
            return {
              select: jest.fn().mockResolvedValue({
                data: [{ brand_name: '스타벅스' }], // 이미 존재하는 브랜드
                error: null,
              }),
              insert: jest.fn().mockResolvedValue({ error: null }),
            }
          }
          if (table === 'brand_sync_logs') {
            return {
              insert: jest.fn().mockResolvedValue({ error: null }),
            }
          }
          return { select: jest.fn().mockReturnThis() }
        }),
      })

      // Act
      const { POST } = await import('../../brands/sync/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands/sync', {
        method: 'POST',
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.results).toBeDefined()
      expect(data.results.newCount).toBeGreaterThanOrEqual(0)
    })

    it('should return 401 when not authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: false, error: 'Unauthorized' })

      // Act
      const { POST } = await import('../../brands/sync/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands/sync', {
        method: 'POST',
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })
  })

  describe('GET /api/admin/brands/sync', () => {
    it('should return sync logs', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockLogs = [
        createMockBrandSyncLog({ id: 'sync-1', brands_synced: 10 }),
        createMockBrandSyncLog({ id: 'sync-2', brands_synced: 5 }),
      ]

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockReturnThis(),
          limit: jest.fn().mockResolvedValue({
            data: mockLogs,
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../brands/sync/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands/sync')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.logs).toHaveLength(2)
    })

    it('should return 500 when database error occurs', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServerSupabaseClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockReturnThis(),
          limit: jest.fn().mockResolvedValue({
            data: null,
            error: { message: 'Database error' },
          }),
        }),
      })

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const { GET } = await import('../../brands/sync/route')
      const request = new NextRequest('http://localhost:3000/api/admin/brands/sync')
      const response = await GET(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toContain('조회 실패')
    })
  })
})
