'use client'

/**
 * useKeywordRuleMutations Hook
 *
 * 키워드 룰 삭제 및 활성화 토글
 */

import { useState, useCallback } from 'react'
import { toast } from 'sonner'
import type { ReviewKeywordRule } from '@/types/admin/review-keyword-rules'

// =============================================================================
// Types
// =============================================================================

export interface UseKeywordRuleMutationsOptions {
  /** 변경 성공 후 콜백 */
  onMutationSuccess: () => void
}

export interface UseKeywordRuleMutationsReturn {
  /** 삭제 확인 대상 룰 ID */
  deleteConfirmId: string | null
  /** 삭제 확인 대상 설정 */
  setDeleteConfirmId: (id: string | null) => void
  /** 삭제 핸들러 */
  handleDelete: (id: string) => Promise<void>
  /** 활성화 토글 핸들러 */
  handleToggleActive: (rule: ReviewKeywordRule) => Promise<void>
}

// =============================================================================
// Hook Implementation
// =============================================================================

/**
 * 키워드 룰 뮤테이션 훅
 *
 * @example
 * ```tsx
 * const { deleteConfirmId, handleDelete, handleToggleActive } = useKeywordRuleMutations({
 *   onMutationSuccess: fetchRules,
 * })
 * ```
 */
export function useKeywordRuleMutations({
  onMutationSuccess,
}: UseKeywordRuleMutationsOptions): UseKeywordRuleMutationsReturn {
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  const handleDelete = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/admin/review-keyword-rules/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete rule')
      }

      toast.success('룰이 삭제되었습니다')
      setDeleteConfirmId(null)
      onMutationSuccess()
    } catch (error) {
      console.error('Error deleting rule:', error)
      toast.error('삭제에 실패했습니다')
    }
  }, [onMutationSuccess])

  const handleToggleActive = useCallback(async (rule: ReviewKeywordRule) => {
    try {
      const response = await fetch(`/api/admin/review-keyword-rules/${rule.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !rule.is_active }),
      })

      if (!response.ok) {
        throw new Error('Failed to toggle rule')
      }

      toast.success(rule.is_active ? '룰이 비활성화되었습니다' : '룰이 활성화되었습니다')
      onMutationSuccess()
    } catch (error) {
      console.error('Error toggling rule:', error)
      toast.error('상태 변경에 실패했습니다')
    }
  }, [onMutationSuccess])

  return {
    deleteConfirmId,
    setDeleteConfirmId,
    handleDelete,
    handleToggleActive,
  }
}
