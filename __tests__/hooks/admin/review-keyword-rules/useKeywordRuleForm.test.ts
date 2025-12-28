/**
 * useKeywordRuleForm Hook Tests
 *
 * 키워드 규칙 폼 상태 관리 훅 테스트
 */

import { renderHook, act, waitFor } from '@testing-library/react'
import { useKeywordRuleForm } from '@/hooks/admin/review-keyword-rules/useKeywordRuleForm'
import type { ReviewKeywordRule } from '@/types/admin/review-keyword-rules'
import { initialFormData } from '@/types/admin/review-keyword-rules'

// =============================================================================
// Mocks
// =============================================================================

// sonner toast mock
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}))

import { toast } from 'sonner'

// fetch mock
const mockFetch = jest.fn()
global.fetch = mockFetch

// =============================================================================
// Test Data
// =============================================================================

const mockRule: ReviewKeywordRule = {
  id: 'rule-1',
  rule_id: 'rule_001',
  rule_name: '필수 키워드',
  target: 'both',
  keywords: ['사주', '운세'],
  condition: 'any_required',
  description: '테스트 설명',
  min_count: 1,
  score_weight: 10,
  is_active: true,
  display_order: 1,
  created_at: '2025-12-01T00:00:00Z',
  updated_at: '2025-12-01T00:00:00Z',
}

const defaultOptions = {
  rulesCount: 5,
  onSaveSuccess: jest.fn(),
}

// =============================================================================
// Tests
// =============================================================================

describe('useKeywordRuleForm', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockFetch.mockReset()
  })

  describe('초기 상태', () => {
    it('초기 폼 상태가 올바르게 설정되어야 함', () => {
      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      expect(result.current.isDialogOpen).toBe(false)
      expect(result.current.editingRule).toBeNull()
      expect(result.current.saving).toBe(false)
      expect(result.current.formData).toEqual(initialFormData)
    })
  })

  describe('openCreateDialog', () => {
    it('생성 모드로 다이얼로그를 열어야 함', () => {
      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openCreateDialog()
      })

      expect(result.current.isDialogOpen).toBe(true)
      expect(result.current.editingRule).toBeNull()
      expect(result.current.formData.rule_name).toBe('')
      expect(result.current.formData.display_order).toBe(6) // rulesCount + 1
    })

    it('rulesCount에 따라 display_order가 설정되어야 함', () => {
      const { result } = renderHook(() =>
        useKeywordRuleForm({ ...defaultOptions, rulesCount: 10 })
      )

      act(() => {
        result.current.openCreateDialog()
      })

      expect(result.current.formData.display_order).toBe(11)
    })
  })

  describe('openEditDialog', () => {
    it('수정 모드로 다이얼로그를 열고 기존 데이터를 로드해야 함', () => {
      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openEditDialog(mockRule)
      })

      expect(result.current.isDialogOpen).toBe(true)
      expect(result.current.editingRule).toEqual(mockRule)
      expect(result.current.formData.rule_id).toBe('rule_001')
      expect(result.current.formData.rule_name).toBe('필수 키워드')
      expect(result.current.formData.keywords).toBe('사주, 운세') // 배열 → 문자열
      expect(result.current.formData.target).toBe('both')
      expect(result.current.formData.condition).toBe('any_required')
      expect(result.current.formData.min_count).toBe(1)
      expect(result.current.formData.is_active).toBe(true)
    })

    it('description이 null인 경우 빈 문자열로 변환되어야 함', () => {
      const ruleWithNullDesc = { ...mockRule, description: null }
      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openEditDialog(ruleWithNullDesc)
      })

      expect(result.current.formData.description).toBe('')
    })
  })

  describe('setIsDialogOpen', () => {
    it('다이얼로그를 닫을 수 있어야 함', () => {
      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openCreateDialog()
      })
      expect(result.current.isDialogOpen).toBe(true)

      act(() => {
        result.current.setIsDialogOpen(false)
      })
      expect(result.current.isDialogOpen).toBe(false)
    })
  })

  describe('setFormData', () => {
    it('폼 데이터를 직접 업데이트할 수 있어야 함', () => {
      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openCreateDialog()
      })

      act(() => {
        result.current.setFormData((prev) => ({
          ...prev,
          rule_name: '새 규칙',
          keywords: '키워드1, 키워드2',
        }))
      })

      expect(result.current.formData.rule_name).toBe('새 규칙')
      expect(result.current.formData.keywords).toBe('키워드1, 키워드2')
    })
  })

  describe('handleSave - Validation', () => {
    it('rule_id가 비어있으면 에러 토스트를 표시해야 함', async () => {
      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openCreateDialog()
      })

      act(() => {
        result.current.setFormData((prev) => ({
          ...prev,
          rule_id: '',
          rule_name: '테스트',
          keywords: '키워드',
        }))
      })

      await act(async () => {
        await result.current.handleSave()
      })

      expect(toast.error).toHaveBeenCalledWith('룰 ID를 입력하세요')
      expect(mockFetch).not.toHaveBeenCalled()
    })

    it('rule_name이 비어있으면 에러 토스트를 표시해야 함', async () => {
      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openCreateDialog()
      })

      act(() => {
        result.current.setFormData((prev) => ({
          ...prev,
          rule_id: 'test_rule',
          rule_name: '',
          keywords: '키워드',
        }))
      })

      await act(async () => {
        await result.current.handleSave()
      })

      expect(toast.error).toHaveBeenCalledWith('룰 이름을 입력하세요')
    })

    it('keywords가 비어있으면 에러 토스트를 표시해야 함', async () => {
      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openCreateDialog()
      })

      act(() => {
        result.current.setFormData((prev) => ({
          ...prev,
          rule_id: 'test_rule',
          rule_name: '테스트',
          keywords: '',
        }))
      })

      await act(async () => {
        await result.current.handleSave()
      })

      expect(toast.error).toHaveBeenCalledWith('키워드를 입력하세요')
    })

    it('min_count가 1 미만이면 에러 토스트를 표시해야 함', async () => {
      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openCreateDialog()
      })

      act(() => {
        result.current.setFormData((prev) => ({
          ...prev,
          rule_id: 'test_rule',
          rule_name: '테스트',
          keywords: '키워드',
          min_count: 0,
        }))
      })

      await act(async () => {
        await result.current.handleSave()
      })

      expect(toast.error).toHaveBeenCalledWith('최소 출현 횟수는 1 이상이어야 합니다')
    })
  })

  describe('handleSave - 새 룰 생성', () => {
    it('새 룰 생성 시 POST 요청을 보내야 함', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      })

      const onSaveSuccess = jest.fn()
      const { result } = renderHook(() =>
        useKeywordRuleForm({ ...defaultOptions, onSaveSuccess })
      )

      act(() => {
        result.current.openCreateDialog()
      })

      act(() => {
        result.current.setFormData((prev) => ({
          ...prev,
          rule_id: 'new_rule',
          rule_name: '새 규칙',
          keywords: '사주, 운세, 궁합',
          target: 'title',
          condition: 'all_required',
          min_count: 2,
        }))
      })

      await act(async () => {
        await result.current.handleSave()
      })

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/admin/review-keyword-rules',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })
      )

      const body = JSON.parse(mockFetch.mock.calls[0][1].body)
      expect(body.rule_id).toBe('new_rule')
      expect(body.rule_name).toBe('새 규칙')
      expect(body.keywords).toEqual(['사주', '운세', '궁합'])
      expect(body.target).toBe('title')
      expect(body.condition).toBe('all_required')
      expect(body.min_count).toBe(2)

      expect(toast.success).toHaveBeenCalledWith('새 룰이 추가되었습니다')
      expect(onSaveSuccess).toHaveBeenCalled()
      expect(result.current.isDialogOpen).toBe(false)
    })

    it('저장 중 saving 상태가 true로 설정되어야 함', async () => {
      let resolvePromise: (value: unknown) => void
      const fetchPromise = new Promise((resolve) => {
        resolvePromise = resolve
      })
      mockFetch.mockReturnValueOnce(fetchPromise)

      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openCreateDialog()
      })

      act(() => {
        result.current.setFormData((prev) => ({
          ...prev,
          rule_id: 'test',
          rule_name: '테스트',
          keywords: '키워드',
        }))
      })

      // 저장 시작
      act(() => {
        result.current.handleSave()
      })

      // saving이 true로 설정됨
      expect(result.current.saving).toBe(true)

      // 요청 완료
      await act(async () => {
        resolvePromise!({
          ok: true,
          json: () => Promise.resolve({ success: true }),
        })
      })

      await waitFor(() => {
        expect(result.current.saving).toBe(false)
      })
    })
  })

  describe('handleSave - 기존 룰 수정', () => {
    it('기존 룰 수정 시 PUT 요청을 보내야 함', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      })

      const onSaveSuccess = jest.fn()
      const { result } = renderHook(() =>
        useKeywordRuleForm({ ...defaultOptions, onSaveSuccess })
      )

      act(() => {
        result.current.openEditDialog(mockRule)
      })

      act(() => {
        result.current.setFormData((prev) => ({
          ...prev,
          rule_name: '수정된 규칙',
        }))
      })

      await act(async () => {
        await result.current.handleSave()
      })

      expect(mockFetch).toHaveBeenCalledWith(
        `/api/admin/review-keyword-rules/${mockRule.id}`,
        expect.objectContaining({
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
        })
      )

      expect(toast.success).toHaveBeenCalledWith('룰이 수정되었습니다')
      expect(onSaveSuccess).toHaveBeenCalled()
    })
  })

  describe('handleSave - 에러 처리', () => {
    it('서버 에러 시 에러 토스트를 표시해야 함', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ error: '중복된 rule_id입니다' }),
      })

      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openCreateDialog()
      })

      act(() => {
        result.current.setFormData((prev) => ({
          ...prev,
          rule_id: 'duplicate',
          rule_name: '테스트',
          keywords: '키워드',
        }))
      })

      await act(async () => {
        await result.current.handleSave()
      })

      expect(toast.error).toHaveBeenCalledWith('중복된 rule_id입니다')
      expect(result.current.isDialogOpen).toBe(true) // 다이얼로그 유지
    })

    it('네트워크 에러 시 일반 에러 메시지를 표시해야 함', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'))

      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openCreateDialog()
      })

      act(() => {
        result.current.setFormData((prev) => ({
          ...prev,
          rule_id: 'test',
          rule_name: '테스트',
          keywords: '키워드',
        }))
      })

      await act(async () => {
        await result.current.handleSave()
      })

      expect(toast.error).toHaveBeenCalledWith('Network error')
      expect(result.current.saving).toBe(false)
    })
  })

  describe('수정 vs 생성 모드 구분', () => {
    it('생성 모드에서 editingRule이 null이어야 함', () => {
      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openCreateDialog()
      })

      expect(result.current.editingRule).toBeNull()
    })

    it('수정 모드에서 editingRule이 설정되어야 함', () => {
      const { result } = renderHook(() => useKeywordRuleForm(defaultOptions))

      act(() => {
        result.current.openEditDialog(mockRule)
      })

      expect(result.current.editingRule).not.toBeNull()
      expect(result.current.editingRule?.id).toBe('rule-1')
    })
  })
})
