'use client'

/**
 * useKeywordRules Hook
 *
 * 키워드 룰 목록 조회 및 상태 관리
 */

import { useState, useCallback } from 'react'
import { toast } from 'sonner'
import type { ReviewKeywordRule } from '@/types/admin/review-keyword-rules'

// =============================================================================
// Types
// =============================================================================

export interface UseKeywordRulesReturn {
  /** 키워드 룰 목록 */
  rules: ReviewKeywordRule[]
  /** 로딩 상태 */
  loading: boolean
  /** 룰 목록 조회 */
  fetchRules: () => Promise<void>
  /** 룰 목록 직접 설정 (낙관적 업데이트용) */
  setRules: React.Dispatch<React.SetStateAction<ReviewKeywordRule[]>>
}

// =============================================================================
// Hook Implementation
// =============================================================================

/**
 * 키워드 룰 목록 조회 훅
 *
 * @example
 * ```tsx
 * const { rules, loading, fetchRules } = useKeywordRules()
 * ```
 */
export function useKeywordRules(): UseKeywordRulesReturn {
  const [rules, setRules] = useState<ReviewKeywordRule[]>([])
  const [loading, setLoading] = useState(true)

  const fetchRules = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/review-keyword-rules')
      if (!response.ok) {
        throw new Error('Failed to fetch rules')
      }
      const data = await response.json()
      setRules(data.rules || [])
    } catch (error) {
      console.error('Error fetching rules:', error)
      toast.error('키워드 룰을 불러오는데 실패했습니다')
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    rules,
    loading,
    fetchRules,
    setRules,
  }
}
