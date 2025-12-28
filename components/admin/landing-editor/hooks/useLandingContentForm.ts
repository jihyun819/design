/**
 * Landing Content Form Hook
 *
 * Split View 편집기의 폼 상태 및 저장 로직을 관리하는 커스텀 훅
 *
 * 주요 기능:
 * - react-hook-form 초기화 및 관리
 * - 저장/취소 액션 처리
 * - 에러 상태 관리
 * - Dirty 상태 추적 (변경사항 감지)
 */

'use client'

import { useForm, UseFormReturn } from 'react-hook-form'
import { useCallback, useState } from 'react'
import { adminApi } from '@/lib/api-client'
import {
  LandingContentFormData,
  toFormData,
  toDbData,
} from '@/types/admin/landing-editor'
import { LandingContent } from '@/types/admin/products'

interface UseLandingContentFormOptions {
  /** 카테고리 ID (API 경로에 사용) */
  categoryId: string
  /** 초기 데이터 (Supabase에서 조회한 landing_content) */
  initialData: LandingContent | null
  /** 저장 성공 시 콜백 */
  onSaveSuccess?: () => void
}

interface UseLandingContentFormReturn {
  /** react-hook-form 인스턴스 */
  form: UseFormReturn<LandingContentFormData>
  /** 저장 중 상태 */
  isSaving: boolean
  /** 저장 에러 메시지 */
  saveError: string | null
  /** 저장 핸들러 */
  handleSave: () => Promise<void>
  /** 취소 핸들러 (초기값으로 리셋) */
  handleCancel: () => void
  /** 변경사항 여부 */
  isDirty: boolean
}

/**
 * 랜딩 콘텐츠 폼 훅
 *
 * @example
 * const { form, handleSave, isDirty } = useLandingContentForm({
 *   categoryId: '123',
 *   initialData: category.landing_content,
 *   onSaveSuccess: () => router.push('/admin/products'),
 * })
 *
 * // FormProvider로 감싸서 하위 컴포넌트에 전달
 * <FormProvider {...form}>
 *   <EditorFormPanel />
 * </FormProvider>
 */
export function useLandingContentForm({
  categoryId,
  initialData,
  onSaveSuccess,
}: UseLandingContentFormOptions): UseLandingContentFormReturn {
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // react-hook-form 초기화
  const form = useForm<LandingContentFormData>({
    defaultValues: toFormData(initialData),
    mode: 'onChange', // 실시간 검증
  })

  /**
   * 저장 핸들러
   *
   * 1. 폼 검증
   * 2. DB 형식으로 변환
   * 3. API 호출 (PUT /api/admin/products/:id)
   * 4. 성공 시 dirty 상태 리셋
   */
  const handleSave = useCallback(async () => {
    // 폼 검증
    const isValid = await form.trigger()
    if (!isValid) {
      setSaveError('입력값을 확인해주세요')
      return
    }

    setIsSaving(true)
    setSaveError(null)

    try {
      const formData = form.getValues()
      const dbData = toDbData(formData)

      // API 호출
      const response = await adminApi.put(`/api/admin/products/${categoryId}`, {
        landing_content: dbData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || '저장에 실패했습니다')
      }

      // 저장 후 dirty 상태 리셋
      form.reset(formData)
      onSaveSuccess?.()
    } catch (error) {
      const message = error instanceof Error ? error.message : '저장에 실패했습니다'
      setSaveError(message)
      console.error('Failed to save landing content:', error)
    } finally {
      setIsSaving(false)
    }
  }, [categoryId, form, onSaveSuccess])

  /**
   * 취소 핸들러
   *
   * 폼을 초기값으로 리셋
   */
  const handleCancel = useCallback(() => {
    form.reset(toFormData(initialData))
    setSaveError(null)
  }, [form, initialData])

  return {
    form,
    isSaving,
    saveError,
    handleSave,
    handleCancel,
    isDirty: form.formState.isDirty,
  }
}