'use client'

/**
 * useKeywordRuleForm Hook
 *
 * 키워드 룰 생성/수정 폼 상태 관리
 */

import { useState, useCallback } from 'react'
import { toast } from 'sonner'
import type { ReviewKeywordRule, RuleFormData } from '@/types/admin/review-keyword-rules'
import { initialFormData } from '@/types/admin/review-keyword-rules'

// =============================================================================
// Types
// =============================================================================

export interface UseKeywordRuleFormOptions {
  /** 현재 룰 개수 (새 룰 생성 시 display_order 계산용) */
  rulesCount: number
  /** 저장 성공 후 콜백 */
  onSaveSuccess: () => void
}

export interface UseKeywordRuleFormReturn {
  /** 폼 데이터 */
  formData: RuleFormData
  /** 폼 데이터 직접 설정 */
  setFormData: React.Dispatch<React.SetStateAction<RuleFormData>>
  /** 수정 중인 룰 (null이면 생성 모드) */
  editingRule: ReviewKeywordRule | null
  /** 다이얼로그 열림 상태 */
  isDialogOpen: boolean
  /** 다이얼로그 열림 상태 설정 */
  setIsDialogOpen: (open: boolean) => void
  /** 저장 중 상태 */
  saving: boolean
  /** 생성 다이얼로그 열기 */
  openCreateDialog: () => void
  /** 수정 다이얼로그 열기 */
  openEditDialog: (rule: ReviewKeywordRule) => void
  /** 저장 핸들러 */
  handleSave: () => Promise<void>
}

// =============================================================================
// Hook Implementation
// =============================================================================

/**
 * 키워드 룰 폼 관리 훅
 *
 * @example
 * ```tsx
 * const { formData, isDialogOpen, handleSave } = useKeywordRuleForm({
 *   rulesCount: rules.length,
 *   onSaveSuccess: fetchRules,
 * })
 * ```
 */
export function useKeywordRuleForm({
  rulesCount,
  onSaveSuccess,
}: UseKeywordRuleFormOptions): UseKeywordRuleFormReturn {
  const [formData, setFormData] = useState<RuleFormData>(initialFormData)
  const [editingRule, setEditingRule] = useState<ReviewKeywordRule | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const openCreateDialog = useCallback(() => {
    setEditingRule(null)
    setFormData({
      ...initialFormData,
      display_order: rulesCount + 1,
    })
    setIsDialogOpen(true)
  }, [rulesCount])

  const openEditDialog = useCallback((rule: ReviewKeywordRule) => {
    setEditingRule(rule)
    setFormData({
      rule_id: rule.rule_id,
      rule_name: rule.rule_name,
      target: rule.target,
      keywords: rule.keywords.join(', '),
      condition: rule.condition,
      description: rule.description || '',
      min_count: rule.min_count || 1,
      score_weight: rule.score_weight,
      is_active: rule.is_active,
      display_order: rule.display_order,
    })
    setIsDialogOpen(true)
  }, [])

  const handleSave = useCallback(async () => {
    // Validation
    if (!formData.rule_id.trim()) {
      toast.error('룰 ID를 입력하세요')
      return
    }
    if (!formData.rule_name.trim()) {
      toast.error('룰 이름을 입력하세요')
      return
    }
    if (!formData.keywords.trim()) {
      toast.error('키워드를 입력하세요')
      return
    }
    if (formData.min_count < 1) {
      toast.error('최소 출현 횟수는 1 이상이어야 합니다')
      return
    }

    setSaving(true)
    try {
      const keywordsArray = formData.keywords
        .split(',')
        .map((k) => k.trim())
        .filter((k) => k.length > 0)

      const payload = {
        rule_id: formData.rule_id.trim(),
        rule_name: formData.rule_name.trim(),
        target: formData.target,
        keywords: keywordsArray,
        condition: formData.condition,
        description: formData.description.trim() || null,
        min_count: formData.min_count,
        score_weight: formData.score_weight,
        is_active: formData.is_active,
        display_order: formData.display_order,
      }

      const url = editingRule
        ? `/api/admin/review-keyword-rules/${editingRule.id}`
        : '/api/admin/review-keyword-rules'
      const method = editingRule ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to save rule')
      }

      toast.success(editingRule ? '룰이 수정되었습니다' : '새 룰이 추가되었습니다')
      setIsDialogOpen(false)
      onSaveSuccess()
    } catch (error) {
      console.error('Error saving rule:', error)
      toast.error(error instanceof Error ? error.message : '저장에 실패했습니다')
    } finally {
      setSaving(false)
    }
  }, [formData, editingRule, onSaveSuccess])

  return {
    formData,
    setFormData,
    editingRule,
    isDialogOpen,
    setIsDialogOpen,
    saving,
    openCreateDialog,
    openEditDialog,
    handleSave,
  }
}
