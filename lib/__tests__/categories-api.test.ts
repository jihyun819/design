/**
 * Categories API 테스트
 * TDD Red-Green-Refactor 방법론 적용
 *
 * Kent Beck's TDD 원칙:
 * 1. 실패하는 테스트를 먼저 작성 (RED)
 * 2. 테스트를 통과하는 최소한의 코드 작성 (GREEN)
 * 3. 코드 개선 (REFACTOR)
 */

// Mock NextResponse before importing routes
const mockNextResponseJson = jest.fn()
jest.mock('next/server', () => {
  const originalModule = jest.requireActual('next/server')
  return {
    ...originalModule,
    NextResponse: {
      json: (data: unknown, init?: { status?: number }) => {
        mockNextResponseJson(data, init)
        return {
          status: init?.status || 200,
          json: async () => data,
          headers: new Map(),
        }
      },
    },
  }
})

// Mock dependencies
jest.mock('@/lib/supabase/storage', () => ({
  createServiceRoleClient: jest.fn(),
}))

jest.mock('@/lib/admin', () => ({
  checkAdminAuth: jest.fn(),
}))

// Import after mocking
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { checkAdminAuth } from '@/lib/admin'

// Type definitions for Category (Product)
interface Category {
  id: string
  name: string
  description: string | null
  icon_url: string | null
  display_order: number
  is_active: boolean
  price: number
  discount_price: number | null
  timer_duration_minutes: number
  is_featured: boolean
  created_at: string
  updated_at: string
}

interface CategoriesResponse {
  categories: Category[]
}

interface CategoryResponse {
  success: boolean
  category?: Category
  error?: string
}

interface DeleteResponse {
  success: boolean
  error?: string
}

describe('Categories API', () => {
  // Mock Supabase client
  const mockSelect = jest.fn()
  const mockInsert = jest.fn()
  const mockUpdate = jest.fn()
  const mockDelete = jest.fn()
  const mockOrder = jest.fn()
  const mockEq = jest.fn()
  const mockSingle = jest.fn()

  const mockSupabaseClient = {
    from: jest.fn(() => ({
      select: mockSelect,
      insert: mockInsert,
      update: mockUpdate,
      delete: mockDelete,
    })),
  }

  beforeEach(() => {
    jest.clearAllMocks()

    // Setup default mock chain
    mockSelect.mockReturnValue({ order: mockOrder })
    mockOrder.mockResolvedValue({ data: [], error: null })
    mockInsert.mockReturnValue({ select: jest.fn().mockReturnValue({ single: mockSingle }) })
    mockUpdate.mockReturnValue({ eq: mockEq })
    mockDelete.mockReturnValue({ eq: mockEq })
    mockEq.mockReturnValue({ select: jest.fn().mockReturnValue({ single: mockSingle }) })
    mockSingle.mockResolvedValue({ data: null, error: null })

    // Default: authenticated admin
    ;(checkAdminAuth as jest.Mock).mockResolvedValue({
      isAdmin: true,
      user: { username: 'admin' },
      error: null,
    })
    ;(createServiceRoleClient as jest.Mock).mockResolvedValue(mockSupabaseClient)
  })

  // ============================================
  // GET /api/admin/categories - List categories
  // ============================================
  describe('GET /api/admin/categories', () => {
    it('should return 401 when not authenticated', async () => {
      // Arrange
      ;(checkAdminAuth as jest.Mock).mockResolvedValue({
        isAdmin: false,
        user: null,
        error: 'Unauthorized',
      })

      // Act
      const { GET } = await import('@/app/api/admin/categories/route')
      const response = await GET()
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should return 403 when user is not admin', async () => {
      // Arrange
      ;(checkAdminAuth as jest.Mock).mockResolvedValue({
        isAdmin: false,
        user: null,
        error: 'Forbidden: Admin access required',
      })

      // Act
      const { GET } = await import('@/app/api/admin/categories/route')
      const response = await GET()
      const data = await response.json()

      // Assert
      expect(response.status).toBe(403)
      expect(data.error).toBe('Forbidden: Admin access required')
    })

    it('should return empty categories array when no categories exist', async () => {
      // Arrange
      mockOrder.mockResolvedValue({ data: [], error: null })

      // Act
      const { GET } = await import('@/app/api/admin/categories/route')
      const response = await GET()
      const data: CategoriesResponse = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.categories).toEqual([])
    })

    it('should return all categories ordered by display_order', async () => {
      // Arrange
      const mockCategories: Category[] = [
        {
          id: 'cat-1',
          name: 'AI 운세 보고서',
          description: 'AI 기반 사주 분석 보고서',
          icon_url: '/icons/ai.png',
          display_order: 0,
          is_active: true,
          price: 30000,
          discount_price: 19900,
          timer_duration_minutes: 60,
          is_featured: true,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
        },
        {
          id: 'cat-2',
          name: '실시간 채팅 상담',
          description: '전문가와 실시간 상담',
          icon_url: '/icons/chat.png',
          display_order: 1,
          is_active: true,
          price: 50000,
          discount_price: null,
          timer_duration_minutes: 60,
          is_featured: false,
          created_at: '2024-01-02T00:00:00Z',
          updated_at: '2024-01-02T00:00:00Z',
        },
      ]
      mockOrder.mockResolvedValue({ data: mockCategories, error: null })

      // Act
      const { GET } = await import('@/app/api/admin/categories/route')
      const response = await GET()
      const data: CategoriesResponse = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.categories).toHaveLength(2)
      expect(data.categories[0].name).toBe('AI 운세 보고서')
      expect(data.categories[1].name).toBe('실시간 채팅 상담')
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('product_categories')
      expect(mockSelect).toHaveBeenCalledWith('*')
      expect(mockOrder).toHaveBeenCalledWith('display_order', { ascending: true })
    })

    it('should return 500 when database error occurs', async () => {
      // Arrange
      mockOrder.mockResolvedValue({
        data: null,
        error: { message: 'Database connection failed' },
      })

      // Act
      const { GET } = await import('@/app/api/admin/categories/route')
      const response = await GET()
      const data = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to fetch categories')
    })
  })

  // ============================================
  // POST /api/admin/categories - Create category
  // ============================================
  describe('POST /api/admin/categories', () => {
    const createRequest = (body: unknown) => {
      return {
        json: async () => body,
      }
    }

    it('should return 401 when not authenticated', async () => {
      // Arrange
      ;(checkAdminAuth as jest.Mock).mockResolvedValue({
        isAdmin: false,
        user: null,
        error: 'Unauthorized',
      })

      const request = createRequest({ name: 'Test Category' })

      // Act
      const { POST } = await import('@/app/api/admin/categories/route')
      const response = await POST(request as any)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should return 400 when name is missing', async () => {
      // Arrange
      const request = createRequest({ description: 'Test description', price: 10000 })

      // Act
      const { POST } = await import('@/app/api/admin/categories/route')
      const response = await POST(request as any)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toBe('Product name is required')
    })

    it('should return 400 when name is empty string', async () => {
      // Arrange
      const request = createRequest({ name: '  ', price: 10000 })

      // Act
      const { POST } = await import('@/app/api/admin/categories/route')
      const response = await POST(request as any)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toBe('Product name is required')
    })

    it('should return 400 when price is missing', async () => {
      // Arrange
      const request = createRequest({ name: 'Test Product' })

      // Act
      const { POST } = await import('@/app/api/admin/categories/route')
      const response = await POST(request as any)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toBe('Valid price is required')
    })

    it('should create category with minimum required fields', async () => {
      // Arrange
      const newCategory: Category = {
        id: 'new-cat-id',
        name: 'New Product',
        description: null,
        icon_url: null,
        display_order: 0,
        is_active: true,
        price: 10000,
        discount_price: null,
        timer_duration_minutes: 60,
        is_featured: false,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
      }

      const mockSelectAfterInsert = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: newCategory, error: null }),
      })
      mockInsert.mockReturnValue({ select: mockSelectAfterInsert })

      const request = createRequest({ name: 'New Product', price: 10000 })

      // Act
      const { POST } = await import('@/app/api/admin/categories/route')
      const response = await POST(request as any)
      const data: CategoryResponse = await response.json()

      // Assert
      expect(response.status).toBe(201)
      expect(data.success).toBe(true)
      expect(data.category).toBeDefined()
      expect(data.category?.name).toBe('New Product')
    })

    it('should create category with all fields', async () => {
      // Arrange
      const categoryData = {
        name: 'Full Product',
        description: 'Full description',
        icon_url: '/icons/full.png',
        display_order: 5,
        is_active: false,
        price: 50000,
        discount_price: 39900,
        timer_duration_minutes: 30,
        is_featured: true,
      }

      const newCategory: Category = {
        id: 'full-cat-id',
        ...categoryData,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
      }

      const mockSelectAfterInsert = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: newCategory, error: null }),
      })
      mockInsert.mockReturnValue({ select: mockSelectAfterInsert })

      const request = createRequest(categoryData)

      // Act
      const { POST } = await import('@/app/api/admin/categories/route')
      const response = await POST(request as any)
      const data: CategoryResponse = await response.json()

      // Assert
      expect(response.status).toBe(201)
      expect(data.success).toBe(true)
      expect(data.category?.name).toBe('Full Product')
      expect(data.category?.description).toBe('Full description')
      expect(data.category?.icon_url).toBe('/icons/full.png')
      expect(data.category?.display_order).toBe(5)
      expect(data.category?.is_active).toBe(false)
      expect(data.category?.price).toBe(50000)
      expect(data.category?.discount_price).toBe(39900)
    })

    it('should return 500 when database insert fails', async () => {
      // Arrange
      const mockSelectAfterInsert = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Insert failed' },
        }),
      })
      mockInsert.mockReturnValue({ select: mockSelectAfterInsert })

      const request = createRequest({ name: 'Test Product', price: 10000 })

      // Act
      const { POST } = await import('@/app/api/admin/categories/route')
      const response = await POST(request as any)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to create product')
    })
  })

  // ============================================
  // PUT /api/admin/categories/[id] - Update category
  // ============================================
  describe('PUT /api/admin/categories/[id]', () => {
    const createRequest = (body: unknown) => {
      return {
        json: async () => body,
      }
    }

    const createParams = (id: string) => ({
      params: Promise.resolve({ id }),
    })

    it('should return 401 when not authenticated', async () => {
      // Arrange
      ;(checkAdminAuth as jest.Mock).mockResolvedValue({
        isAdmin: false,
        user: null,
        error: 'Unauthorized',
      })

      const request = createRequest({ name: 'Updated Category' })

      // Act
      const { PUT } = await import('@/app/api/admin/categories/[id]/route')
      const response = await PUT(request as any, createParams('cat-1'))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should return 400 when id is missing', async () => {
      // Arrange
      const request = createRequest({ name: 'Updated Product' })

      // Act
      const { PUT } = await import('@/app/api/admin/categories/[id]/route')
      const response = await PUT(request as any, createParams(''))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toBe('Product ID is required')
    })

    it('should return 404 when category not found', async () => {
      // Arrange
      const mockSelectAfterUpdate = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      })
      mockEq.mockReturnValue({ select: mockSelectAfterUpdate })
      mockUpdate.mockReturnValue({ eq: mockEq })

      const request = createRequest({ name: 'Updated Product' })

      // Act
      const { PUT } = await import('@/app/api/admin/categories/[id]/route')
      const response = await PUT(request as any, createParams('non-existent-id'))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(404)
      expect(data.error).toBe('Product not found')
    })

    it('should update category successfully', async () => {
      // Arrange
      const updatedCategory: Category = {
        id: 'cat-1',
        name: 'Updated Product',
        description: 'Updated description',
        icon_url: '/icons/updated.png',
        display_order: 10,
        is_active: false,
        price: 30000,
        discount_price: 25000,
        timer_duration_minutes: 60,
        is_featured: false,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-02T00:00:00Z',
      }

      const mockSelectAfterUpdate = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: updatedCategory, error: null }),
      })
      mockEq.mockReturnValue({ select: mockSelectAfterUpdate })
      mockUpdate.mockReturnValue({ eq: mockEq })

      const request = createRequest({
        name: 'Updated Product',
        description: 'Updated description',
        icon_url: '/icons/updated.png',
        display_order: 10,
        is_active: false,
      })

      // Act
      const { PUT } = await import('@/app/api/admin/categories/[id]/route')
      const response = await PUT(request as any, createParams('cat-1'))
      const data: CategoryResponse = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.category?.name).toBe('Updated Product')
      expect(data.category?.description).toBe('Updated description')
    })

    it('should update only provided fields', async () => {
      // Arrange
      const partiallyUpdatedCategory: Category = {
        id: 'cat-1',
        name: 'Only Name Updated',
        description: 'Original description',
        icon_url: '/icons/original.png',
        display_order: 0,
        is_active: true,
        price: 20000,
        discount_price: null,
        timer_duration_minutes: 60,
        is_featured: false,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-02T00:00:00Z',
      }

      const mockSelectAfterUpdate = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: partiallyUpdatedCategory, error: null }),
      })
      mockEq.mockReturnValue({ select: mockSelectAfterUpdate })
      mockUpdate.mockReturnValue({ eq: mockEq })

      const request = createRequest({ name: 'Only Name Updated' })

      // Act
      const { PUT } = await import('@/app/api/admin/categories/[id]/route')
      const response = await PUT(request as any, createParams('cat-1'))
      const data: CategoryResponse = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.category?.name).toBe('Only Name Updated')
    })

    it('should return 500 when database update fails', async () => {
      // Arrange
      const mockSelectAfterUpdate = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Update failed' },
        }),
      })
      mockEq.mockReturnValue({ select: mockSelectAfterUpdate })
      mockUpdate.mockReturnValue({ eq: mockEq })

      const request = createRequest({ name: 'Updated Product' })

      // Act
      const { PUT } = await import('@/app/api/admin/categories/[id]/route')
      const response = await PUT(request as any, createParams('cat-1'))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to update product')
    })
  })

  // ============================================
  // DELETE /api/admin/categories/[id] - Delete category
  // ============================================
  describe('DELETE /api/admin/categories/[id]', () => {
    const createParams = (id: string) => ({
      params: Promise.resolve({ id }),
    })

    it('should return 401 when not authenticated', async () => {
      // Arrange
      ;(checkAdminAuth as jest.Mock).mockResolvedValue({
        isAdmin: false,
        user: null,
        error: 'Unauthorized',
      })

      // Act
      const { DELETE } = await import('@/app/api/admin/categories/[id]/route')
      const response = await DELETE({} as any, createParams('cat-1'))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should return 400 when id is missing', async () => {
      // Arrange

      // Act
      const { DELETE } = await import('@/app/api/admin/categories/[id]/route')
      const response = await DELETE({} as any, createParams(''))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toBe('Product ID is required')
    })

    it('should delete category successfully', async () => {
      // Arrange
      mockEq.mockResolvedValue({ error: null })
      mockDelete.mockReturnValue({ eq: mockEq })

      // Act
      const { DELETE } = await import('@/app/api/admin/categories/[id]/route')
      const response = await DELETE({} as any, createParams('cat-1'))
      const data: DeleteResponse = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('product_categories')
      expect(mockDelete).toHaveBeenCalled()
      expect(mockEq).toHaveBeenCalledWith('id', 'cat-1')
    })

    it('should return 500 when database delete fails', async () => {
      // Arrange
      mockEq.mockResolvedValue({ error: { message: 'Delete failed' } })
      mockDelete.mockReturnValue({ eq: mockEq })

      // Act
      const { DELETE } = await import('@/app/api/admin/categories/[id]/route')
      const response = await DELETE({} as any, createParams('cat-1'))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to delete product')
    })
  })
})
