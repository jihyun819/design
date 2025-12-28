/**
 * Admin Categories API Integration Tests
 *
 * P3 Priority Tests:
 * - GET /api/admin/categories (목록 조회)
 * - POST /api/admin/categories (상품 생성)
 * - PUT /api/admin/categories/[id] (상품 수정)
 * - DELETE /api/admin/categories/[id] (상품 삭제)
 */

// Mock 설정
const mockCreateServiceRoleClient = jest.fn()
const mockCheckAdminAuth = jest.fn()

jest.mock('@/lib/supabase/storage', () => ({
  createServiceRoleClient: () => mockCreateServiceRoleClient(),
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
import { createMockCategory } from '../utils/test-factories'

// 테스트 데이터
const mockCategory = createMockCategory({
  id: 'cat-123',
  name: '기본 운세',
  price: 50000,
  discount_price: 39000,
  is_active: true,
  display_order: 1,
})

describe('Admin Categories API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/admin/categories', () => {
    it('should return categories list when authenticated as admin', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockCategories = [mockCategory, createMockCategory({ id: 'cat-456', name: '프리미엄 운세', display_order: 2 })]

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: mockCategories,
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../categories/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.categories).toHaveLength(2)
      expect(data.categories[0].name).toBe('기본 운세')
    })

    it('should return 401 when not authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: false, error: 'Unauthorized' })

      // Act
      const { GET } = await import('../../categories/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should return 500 when database error occurs', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: null,
            error: { message: 'Database connection failed' },
          }),
        }),
      })

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const { GET } = await import('../../categories/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories')
      const response = await GET(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toContain('Failed to fetch')
    })

    it('should return empty array when no categories exist', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnThis(),
          order: jest.fn().mockResolvedValue({
            data: [],
            error: null,
          }),
        }),
      })

      // Act
      const { GET } = await import('../../categories/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories')
      const response = await GET(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.categories).toEqual([])
    })
  })

  describe('POST /api/admin/categories', () => {
    it('should create category with valid input', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const newCategory = createMockCategory({ id: 'new-cat-123', name: '신규 상품', price: 30000 })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          update: jest.fn().mockReturnThis(),
          eq: jest.fn().mockResolvedValue({ error: null }),
          insert: jest.fn().mockReturnThis(),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: newCategory,
            error: null,
          }),
        }),
      })

      // Act
      const { POST } = await import('../../categories/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({
          name: '신규 상품',
          price: 30000,
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(201)
      expect(data.success).toBe(true)
      expect(data.category.name).toBe('신규 상품')
    })

    it('should return 400 when name is missing', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Act
      const { POST } = await import('../../categories/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({
          price: 30000,
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('name')
    })

    it('should return 400 when price is missing', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Act
      const { POST } = await import('../../categories/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({
          name: '테스트 상품',
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('price')
    })

    it('should return 400 when price is negative', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Act
      const { POST } = await import('../../categories/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({
          name: '테스트 상품',
          price: -1000,
        }),
      })
      const response = await POST(request)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('price')
    })

    it('should handle is_featured flag and unset other featured products', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const mockUpdate = jest.fn().mockReturnThis()
      const mockEq = jest.fn().mockResolvedValue({ error: null })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          update: mockUpdate,
          eq: mockEq,
          insert: jest.fn().mockReturnThis(),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: createMockCategory({ is_featured: true }),
            error: null,
          }),
        }),
      })

      // Act
      const { POST } = await import('../../categories/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({
          name: '프리미엄 상품',
          price: 100000,
          is_featured: true,
        }),
      })
      const response = await POST(request)

      // Assert
      expect(response.status).toBe(201)
      expect(mockUpdate).toHaveBeenCalledWith({ is_featured: false })
    })

    it('should return 500 when database insert fails', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          update: jest.fn().mockReturnThis(),
          eq: jest.fn().mockResolvedValue({ error: null }),
          insert: jest.fn().mockReturnThis(),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: { message: 'Insert failed' },
          }),
        }),
      })

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const { POST } = await import('../../categories/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({
          name: '테스트 상품',
          price: 30000,
        }),
      })
      const response = await POST(request)
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toContain('Failed to create')
    })
  })
})

describe('Admin Categories [id] API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('PUT /api/admin/categories/[id]', () => {
    it('should update category with valid input', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      const updatedCategory = createMockCategory({
        id: 'cat-123',
        name: '수정된 상품',
        price: 45000,
      })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          update: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          neq: jest.fn().mockResolvedValue({ error: null }),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: updatedCategory,
            error: null,
          }),
        }),
      })

      // Act
      const { PUT } = await import('../../categories/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories/cat-123', {
        method: 'PUT',
        body: JSON.stringify({
          name: '수정된 상품',
          price: 45000,
        }),
      })
      const response = await PUT(request, { params: Promise.resolve({ id: 'cat-123' }) })
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.category.name).toBe('수정된 상품')
    })

    it('should return 400 when route params are invalid', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      // Act
      const { PUT } = await import('../../categories/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories/', {
        method: 'PUT',
        body: JSON.stringify({ name: 'Test' }),
      })
      // routeParams가 undefined인 경우
      const response = await PUT(request, undefined as unknown as { params: Promise<{ id: string }> })
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toContain('Invalid route params')
    })

    it('should return 404 when category not found', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          update: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          neq: jest.fn().mockResolvedValue({ error: null }),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      })

      // Act
      const { PUT } = await import('../../categories/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories/nonexistent', {
        method: 'PUT',
        body: JSON.stringify({ name: 'Test' }),
      })
      const response = await PUT(request, { params: Promise.resolve({ id: 'nonexistent' }) })
      const data = await response.json()

      // Assert
      expect(response.status).toBe(404)
      expect(data.error).toContain('not found')
    })

    it('should return 500 when database update fails', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          update: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          neq: jest.fn().mockResolvedValue({ error: null }),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: { message: 'Update failed' },
          }),
        }),
      })

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const { PUT } = await import('../../categories/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories/cat-123', {
        method: 'PUT',
        body: JSON.stringify({ name: 'Test' }),
      })
      const response = await PUT(request, { params: Promise.resolve({ id: 'cat-123' }) })
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toContain('Failed to update')
    })
  })

  describe('DELETE /api/admin/categories/[id]', () => {
    it('should delete category when authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          delete: jest.fn().mockReturnThis(),
          eq: jest.fn().mockResolvedValue({ error: null }),
        }),
      })

      // Act
      const { DELETE } = await import('../../categories/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories/cat-123', {
        method: 'DELETE',
      })
      const response = await DELETE(request, { params: Promise.resolve({ id: 'cat-123' }) })
      const data = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
    })

    it('should return 401 when not authenticated', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: false, error: 'Unauthorized' })

      // Act
      const { DELETE } = await import('../../categories/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories/cat-123', {
        method: 'DELETE',
      })
      const response = await DELETE(request, { params: Promise.resolve({ id: 'cat-123' }) })
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should return 500 when database delete fails', async () => {
      // Arrange
      mockCheckAdminAuth.mockResolvedValue({ isAdmin: true, adminId: 'admin-123' })

      mockCreateServiceRoleClient.mockResolvedValue({
        from: jest.fn().mockReturnValue({
          delete: jest.fn().mockReturnThis(),
          eq: jest.fn().mockResolvedValue({
            error: { message: 'Delete failed' },
          }),
        }),
      })

      // Act
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const { DELETE } = await import('../../categories/[id]/route')
      const request = new NextRequest('http://localhost:3000/api/admin/categories/cat-123', {
        method: 'DELETE',
      })
      const response = await DELETE(request, { params: Promise.resolve({ id: 'cat-123' }) })
      const data = await response.json()
      consoleSpy.mockRestore()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toContain('Failed to delete')
    })
  })
})
