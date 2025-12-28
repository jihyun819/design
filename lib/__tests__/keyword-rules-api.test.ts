/**
 * Keyword Rules API Tests
 * TDD Red-Green-Refactor methodology applied
 *
 * Kent Beck's TDD principles:
 * 1. Write a failing test first (RED)
 * 2. Write minimum code to pass the test (GREEN)
 * 3. Refactor for quality (REFACTOR)
 *
 * This test suite covers:
 * - GET /api/admin/keyword-rules - List all keyword rules
 * - POST /api/admin/keyword-rules - Create new keyword rule
 * - PUT /api/admin/keyword-rules/[id] - Update keyword rule
 * - DELETE /api/admin/keyword-rules/[id] - Delete keyword rule
 *
 * Special error handling:
 * - 409 Conflict for duplicate keywords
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
import { AiInstructionRule } from '@/types/admin'

// Response type definitions
interface AiInstructionRulesResponse {
  rules: AiInstructionRule[]
}

interface AiInstructionRuleResponse {
  success: boolean
  rule?: AiInstructionRule
  error?: string
}

interface DeleteResponse {
  success: boolean
  error?: string
}

describe('Keyword Rules API', () => {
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
    mockOrder.mockReturnValue({ order: mockOrder }) // Chain order calls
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
  // GET /api/admin/keyword-rules - List keyword rules
  // ============================================
  describe('GET /api/admin/keyword-rules', () => {
    it('should return 401 when not authenticated', async () => {
      // Arrange
      ;(checkAdminAuth as jest.Mock).mockResolvedValue({
        isAdmin: false,
        user: null,
        error: 'Unauthorized',
      })

      // Act
      const { GET } = await import('@/app/api/admin/keyword-rules/route')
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
      const { GET } = await import('@/app/api/admin/keyword-rules/route')
      const response = await GET()
      const data = await response.json()

      // Assert
      expect(response.status).toBe(403)
      expect(data.error).toBe('Forbidden: Admin access required')
    })

    it('should return empty rules array when no keyword rules exist', async () => {
      // Arrange - mock chained order calls: .order('priority').order('created_at')
      const mockSecondOrder = jest.fn().mockResolvedValue({ data: [], error: null })
      mockOrder.mockReturnValue({ order: mockSecondOrder })

      // Act
      const { GET } = await import('@/app/api/admin/keyword-rules/route')
      const response = await GET()
      const data: AiInstructionRulesResponse = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.rules).toEqual([])
    })

    it('should return all keyword rules ordered by priority DESC, then created_at DESC', async () => {
      // Arrange
      const mockRules: AiInstructionRule[] = [
        {
          id: 'rule-1',
          keyword: '결혼운',
          instruction: '결혼 시기와 배우자 특성을 상세히 설명하세요',
          priority: 10,
          is_active: true,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
        },
        {
          id: 'rule-2',
          keyword: '재물운',
          instruction: '재물 흐름과 투자 시기를 분석하세요',
          priority: 5,
          is_active: true,
          created_at: '2024-01-02T00:00:00Z',
          updated_at: '2024-01-02T00:00:00Z',
        },
        {
          id: 'rule-3',
          keyword: '건강운',
          instruction: '건강 주의 사항과 좋은 시기를 안내하세요',
          priority: 5,
          is_active: false,
          created_at: '2024-01-03T00:00:00Z',
          updated_at: '2024-01-03T00:00:00Z',
        },
      ]

      // Mock chained order calls
      const mockSecondOrder = jest.fn().mockResolvedValue({ data: mockRules, error: null })
      mockOrder.mockReturnValue({ order: mockSecondOrder })

      // Act
      const { GET } = await import('@/app/api/admin/keyword-rules/route')
      const response = await GET()
      const data: AiInstructionRulesResponse = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.rules).toHaveLength(3)
      expect(data.rules[0].keyword).toBe('결혼운')
      expect(data.rules[0].priority).toBe(10)
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('keyword_rules')
      expect(mockSelect).toHaveBeenCalledWith('*')
      expect(mockOrder).toHaveBeenCalledWith('priority', { ascending: false })
      expect(mockSecondOrder).toHaveBeenCalledWith('created_at', { ascending: false })
    })

    it('should return 500 when database error occurs', async () => {
      // Arrange
      mockOrder.mockReturnValue({
        order: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Database connection failed' },
        }),
      })

      // Act
      const { GET } = await import('@/app/api/admin/keyword-rules/route')
      const response = await GET()
      const data = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to fetch keyword rules')
    })
  })

  // ============================================
  // POST /api/admin/keyword-rules - Create keyword rule
  // ============================================
  describe('POST /api/admin/keyword-rules', () => {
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

      const request = createRequest({ keyword: '결혼운', instruction: '설명' })

      // Act
      const { POST } = await import('@/app/api/admin/keyword-rules/route')
      const response = await POST(request as any)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should return 400 when keyword is missing', async () => {
      // Arrange
      const request = createRequest({ instruction: '설명' })

      // Act
      const { POST } = await import('@/app/api/admin/keyword-rules/route')
      const response = await POST(request as any)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toBe('Keyword is required')
    })

    it('should return 400 when keyword is empty string', async () => {
      // Arrange
      const request = createRequest({ keyword: '  ', instruction: '설명' })

      // Act
      const { POST } = await import('@/app/api/admin/keyword-rules/route')
      const response = await POST(request as any)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toBe('Keyword is required')
    })

    it('should return 400 when instruction is missing', async () => {
      // Arrange
      const request = createRequest({ keyword: '결혼운' })

      // Act
      const { POST } = await import('@/app/api/admin/keyword-rules/route')
      const response = await POST(request as any)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toBe('Instruction is required')
    })

    it('should return 400 when instruction is empty string', async () => {
      // Arrange
      const request = createRequest({ keyword: '결혼운', instruction: '  ' })

      // Act
      const { POST } = await import('@/app/api/admin/keyword-rules/route')
      const response = await POST(request as any)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toBe('Instruction is required')
    })

    it('should return 409 when keyword already exists', async () => {
      // Arrange
      const mockSelectAfterInsert = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({
          data: null,
          error: {
            code: '23505', // PostgreSQL unique violation
            message: 'duplicate key value violates unique constraint',
          },
        }),
      })
      mockInsert.mockReturnValue({ select: mockSelectAfterInsert })

      const request = createRequest({ keyword: '결혼운', instruction: '설명' })

      // Act
      const { POST } = await import('@/app/api/admin/keyword-rules/route')
      const response = await POST(request as any)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(409)
      expect(data.error).toBe('이미 존재하는 키워드입니다')
    })

    it('should create keyword rule with minimum required fields', async () => {
      // Arrange
      const newRule: AiInstructionRule = {
        id: 'new-rule-id',
        keyword: '결혼운',
        instruction: '결혼 시기와 배우자 특성을 상세히 설명하세요',
        priority: 0,
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
      }

      const mockSelectAfterInsert = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: newRule, error: null }),
      })
      mockInsert.mockReturnValue({ select: mockSelectAfterInsert })

      const request = createRequest({
        keyword: '결혼운',
        instruction: '결혼 시기와 배우자 특성을 상세히 설명하세요',
      })

      // Act
      const { POST } = await import('@/app/api/admin/keyword-rules/route')
      const response = await POST(request as any)
      const data: AiInstructionRuleResponse = await response.json()

      // Assert
      expect(response.status).toBe(201)
      expect(data.success).toBe(true)
      expect(data.rule).toBeDefined()
      expect(data.rule?.keyword).toBe('결혼운')
      expect(data.rule?.priority).toBe(0)
      expect(data.rule?.is_active).toBe(true)
    })

    it('should create keyword rule with all fields', async () => {
      // Arrange
      const ruleData = {
        keyword: '재물운',
        instruction: '재물 흐름을 분석하세요',
        priority: 10,
        is_active: false,
      }

      const newRule: AiInstructionRule = {
        id: 'full-rule-id',
        ...ruleData,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
      }

      const mockSelectAfterInsert = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: newRule, error: null }),
      })
      mockInsert.mockReturnValue({ select: mockSelectAfterInsert })

      const request = createRequest(ruleData)

      // Act
      const { POST } = await import('@/app/api/admin/keyword-rules/route')
      const response = await POST(request as any)
      const data: AiInstructionRuleResponse = await response.json()

      // Assert
      expect(response.status).toBe(201)
      expect(data.success).toBe(true)
      expect(data.rule?.keyword).toBe('재물운')
      expect(data.rule?.instruction).toBe('재물 흐름을 분석하세요')
      expect(data.rule?.priority).toBe(10)
      expect(data.rule?.is_active).toBe(false)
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

      const request = createRequest({
        keyword: '결혼운',
        instruction: '설명',
      })

      // Act
      const { POST } = await import('@/app/api/admin/keyword-rules/route')
      const response = await POST(request as any)
      const data = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to create keyword rule')
    })
  })

  // ============================================
  // PUT /api/admin/keyword-rules/[id] - Update keyword rule
  // ============================================
  describe('PUT /api/admin/keyword-rules/[id]', () => {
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

      const request = createRequest({ keyword: '수정된 키워드' })

      // Act
      const { PUT } = await import('@/app/api/admin/keyword-rules/[id]/route')
      const response = await PUT(request as any, createParams('rule-1'))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should return 400 when id is missing', async () => {
      // Arrange
      const request = createRequest({ keyword: '수정된 키워드' })

      // Act
      const { PUT } = await import('@/app/api/admin/keyword-rules/[id]/route')
      const response = await PUT(request as any, createParams(''))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toBe('Keyword rule ID is required')
    })

    it('should return 404 when keyword rule not found', async () => {
      // Arrange
      const mockSelectAfterUpdate = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      })
      mockEq.mockReturnValue({ select: mockSelectAfterUpdate })
      mockUpdate.mockReturnValue({ eq: mockEq })

      const request = createRequest({ keyword: '수정된 키워드' })

      // Act
      const { PUT } = await import('@/app/api/admin/keyword-rules/[id]/route')
      const response = await PUT(request as any, createParams('non-existent-id'))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(404)
      expect(data.error).toBe('Keyword rule not found')
    })

    it('should return 409 when updating to a duplicate keyword', async () => {
      // Arrange
      const mockSelectAfterUpdate = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({
          data: null,
          error: {
            code: '23505', // PostgreSQL unique violation
            message: 'duplicate key value violates unique constraint',
          },
        }),
      })
      mockEq.mockReturnValue({ select: mockSelectAfterUpdate })
      mockUpdate.mockReturnValue({ eq: mockEq })

      const request = createRequest({ keyword: '이미 존재하는 키워드' })

      // Act
      const { PUT } = await import('@/app/api/admin/keyword-rules/[id]/route')
      const response = await PUT(request as any, createParams('rule-1'))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(409)
      expect(data.error).toBe('이미 존재하는 키워드입니다')
    })

    it('should update keyword rule successfully', async () => {
      // Arrange
      const updatedRule: AiInstructionRule = {
        id: 'rule-1',
        keyword: '수정된 결혼운',
        instruction: '수정된 설명',
        priority: 20,
        is_active: false,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-02T00:00:00Z',
      }

      const mockSelectAfterUpdate = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: updatedRule, error: null }),
      })
      mockEq.mockReturnValue({ select: mockSelectAfterUpdate })
      mockUpdate.mockReturnValue({ eq: mockEq })

      const request = createRequest({
        keyword: '수정된 결혼운',
        instruction: '수정된 설명',
        priority: 20,
        is_active: false,
      })

      // Act
      const { PUT } = await import('@/app/api/admin/keyword-rules/[id]/route')
      const response = await PUT(request as any, createParams('rule-1'))
      const data: AiInstructionRuleResponse = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.rule?.keyword).toBe('수정된 결혼운')
      expect(data.rule?.instruction).toBe('수정된 설명')
      expect(data.rule?.priority).toBe(20)
      expect(data.rule?.is_active).toBe(false)
    })

    it('should update only provided fields', async () => {
      // Arrange
      const partiallyUpdatedRule: AiInstructionRule = {
        id: 'rule-1',
        keyword: '원래 키워드',
        instruction: '원래 설명',
        priority: 50,
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-02T00:00:00Z',
      }

      const mockSelectAfterUpdate = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: partiallyUpdatedRule, error: null }),
      })
      mockEq.mockReturnValue({ select: mockSelectAfterUpdate })
      mockUpdate.mockReturnValue({ eq: mockEq })

      const request = createRequest({ priority: 50 })

      // Act
      const { PUT } = await import('@/app/api/admin/keyword-rules/[id]/route')
      const response = await PUT(request as any, createParams('rule-1'))
      const data: AiInstructionRuleResponse = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.rule?.priority).toBe(50)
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

      const request = createRequest({ keyword: '수정된 키워드' })

      // Act
      const { PUT } = await import('@/app/api/admin/keyword-rules/[id]/route')
      const response = await PUT(request as any, createParams('rule-1'))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to update keyword rule')
    })
  })

  // ============================================
  // DELETE /api/admin/keyword-rules/[id] - Delete keyword rule
  // ============================================
  describe('DELETE /api/admin/keyword-rules/[id]', () => {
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
      const { DELETE } = await import('@/app/api/admin/keyword-rules/[id]/route')
      const response = await DELETE({} as any, createParams('rule-1'))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should return 400 when id is missing', async () => {
      // Arrange

      // Act
      const { DELETE } = await import('@/app/api/admin/keyword-rules/[id]/route')
      const response = await DELETE({} as any, createParams(''))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(data.error).toBe('Keyword rule ID is required')
    })

    it('should delete keyword rule successfully', async () => {
      // Arrange
      mockEq.mockResolvedValue({ error: null })
      mockDelete.mockReturnValue({ eq: mockEq })

      // Act
      const { DELETE } = await import('@/app/api/admin/keyword-rules/[id]/route')
      const response = await DELETE({} as any, createParams('rule-1'))
      const data: DeleteResponse = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('keyword_rules')
      expect(mockDelete).toHaveBeenCalled()
      expect(mockEq).toHaveBeenCalledWith('id', 'rule-1')
    })

    it('should return 500 when database delete fails', async () => {
      // Arrange
      mockEq.mockResolvedValue({ error: { message: 'Delete failed' } })
      mockDelete.mockReturnValue({ eq: mockEq })

      // Act
      const { DELETE } = await import('@/app/api/admin/keyword-rules/[id]/route')
      const response = await DELETE({} as any, createParams('rule-1'))
      const data = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to delete keyword rule')
    })
  })
})
