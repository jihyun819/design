'use client'

import { useState, useCallback } from 'react'

// ============================================================================
// Types
// ============================================================================

export type BlockType = 'permanent' | 'temporary'

export interface BlockFormState {
  phone: string
  type: BlockType
  reason: string
  notes: string
}

export interface UseBlockFormOptions {
  /** 폼 제출 핸들러 (외부 주입) */
  onSubmit?: (data: BlockFormState) => Promise<boolean>
}

export interface UseBlockFormReturn {
  /** 폼 상태 */
  form: BlockFormState
  /** 제출 중 */
  isSubmitting: boolean
  /** 유효성 검사 통과 여부 */
  isValid: boolean
  /** 전화번호 변경 */
  setPhone: (value: string) => void
  /** 유형 변경 */
  setType: (value: BlockType) => void
  /** 사유 변경 */
  setReason: (value: string) => void
  /** 메모 변경 */
  setNotes: (value: string) => void
  /** 폼 리셋 */
  reset: () => void
  /** 폼 제출 */
  submit: () => Promise<boolean>
}

const INITIAL_FORM: BlockFormState = {
  phone: '',
  type: 'permanent',
  reason: '',
  notes: '',
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 차단 추가 폼 상태 관리 훅
 *
 * @example
 * ```tsx
 * const {
 *   form,
 *   isSubmitting,
 *   isValid,
 *   setPhone,
 *   setType,
 *   setReason,
 *   reset,
 *   submit,
 * } = useBlockForm({
 *   onSubmit: async (data) => {
 *     return await addBlock(data)
 *   }
 * })
 * ```
 */
export function useBlockForm(options: UseBlockFormOptions = {}): UseBlockFormReturn {
  const { onSubmit } = options

  const [form, setForm] = useState<BlockFormState>(INITIAL_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 유효성 검사
  const isValid = form.phone.trim().length > 0 && form.reason.trim().length > 0

  const setPhone = useCallback((value: string) => {
    setForm((prev) => ({ ...prev, phone: value }))
  }, [])

  const setType = useCallback((value: BlockType) => {
    setForm((prev) => ({ ...prev, type: value }))
  }, [])

  const setReason = useCallback((value: string) => {
    setForm((prev) => ({ ...prev, reason: value }))
  }, [])

  const setNotes = useCallback((value: string) => {
    setForm((prev) => ({ ...prev, notes: value }))
  }, [])

  const reset = useCallback(() => {
    setForm(INITIAL_FORM)
    setIsSubmitting(false)
  }, [])

  const submit = useCallback(async (): Promise<boolean> => {
    if (!isValid || !onSubmit) return false

    setIsSubmitting(true)
    try {
      const success = await onSubmit(form)
      if (success) {
        reset()
      }
      return success
    } finally {
      setIsSubmitting(false)
    }
  }, [form, isValid, onSubmit, reset])

  return {
    form,
    isSubmitting,
    isValid,
    setPhone,
    setType,
    setReason,
    setNotes,
    reset,
    submit,
  }
}