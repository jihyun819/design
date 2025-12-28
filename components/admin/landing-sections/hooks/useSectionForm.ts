/**
 * Landing Section Form Hook
 *
 * 섹션 편집기의 폼 상태 및 저장 로직을 관리하는 커스텀 훅
 *
 * 주요 기능:
 * - react-hook-form 초기화 및 관리
 * - zodResolver를 통한 폼 검증
 * - 저장/취소 액션 처리
 * - 에러 상태 관리
 * - Dirty 상태 추적 (변경사항 감지)
 *
 * SOLID 원칙:
 * - S: 폼 상태 관리만 담당
 * - O: 새로운 섹션 타입 추가 시 스키마만 확장
 * - D: API 클라이언트 추상화 활용
 */

'use client'

import { useForm, UseFormReturn } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { z } from 'zod'
import { adminApi } from '@/lib/api-client'

// =============================================================================
// Zod Schemas
// =============================================================================

/**
 * 섹션 콘텐츠 기본 스키마
 * section_type별로 더 구체적인 스키마로 확장 가능
 */
const sectionContentSchema = z.record(z.string(), z.unknown())

/**
 * 섹션 폼 데이터 스키마
 */
const sectionFormSchema = z.object({
  section_title: z.string().min(1, '섹션 제목을 입력해주세요'),
  content: sectionContentSchema,
})

export type SectionFormData = z.infer<typeof sectionFormSchema>

// =============================================================================
// Types
// =============================================================================

interface UseSectionFormOptions {
  /** 섹션 키 (API 경로에 사용) */
  sectionKey: string
  /** 섹션 제목 */
  sectionTitle: string
  /** 초기 콘텐츠 데이터 */
  initialContent: Record<string, unknown>
  /** 읽기 전용 모드 */
  isReadOnly?: boolean
  /** 저장 성공 시 콜백 */
  onSaveSuccess?: () => void
  /** 저장 실패 시 콜백 */
  onSaveError?: (error: string) => void
}

interface UseSectionFormReturn {
  /** react-hook-form 인스턴스 */
  form: UseFormReturn<SectionFormData>
  /** 저장 중 상태 */
  isSaving: boolean
  /** 저장 에러 메시지 */
  saveError: string | null
  /** 저장 핸들러 */
  handleSave: () => Promise<void>
  /** 취소 핸들러 (목록으로 이동 + dirty check) */
  handleCancel: () => void
  /** 변경사항 여부 */
  isDirty: boolean
  /** 읽기 전용 모드 */
  isReadOnly: boolean
}

// =============================================================================
// Hook Implementation
// =============================================================================

/**
 * 섹션 폼 훅
 *
 * @example
 * const { form, handleSave, isDirty, isSaving } = useSectionForm({
 *   sectionKey: 'hero',
 *   sectionTitle: '히어로 섹션',
 *   initialContent: { headline: '...' },
 *   onSaveSuccess: () => toast.success('저장되었습니다'),
 * })
 */
export function useSectionForm({
  sectionKey,
  sectionTitle,
  initialContent,
  isReadOnly = false,
  onSaveSuccess,
  onSaveError,
}: UseSectionFormOptions): UseSectionFormReturn {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // react-hook-form 초기화
  const form = useForm<SectionFormData>({
    resolver: zodResolver(sectionFormSchema),
    defaultValues: {
      section_title: sectionTitle,
      content: initialContent,
    },
    mode: 'onChange', // 실시간 검증
  })

  /**
   * 저장 핸들러
   *
   * 1. 읽기 전용 모드 체크
   * 2. 폼 검증
   * 3. API 호출 (PUT /api/admin/landing-sections/[sectionKey])
   * 4. 성공 시 dirty 상태 리셋
   */
  const handleSave = useCallback(async () => {
    // 읽기 전용 모드에서는 저장 불가
    if (isReadOnly) {
      setSaveError('이 섹션은 편집할 수 없습니다')
      return
    }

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

      // API 호출
      const response = await adminApi.put(`/api/admin/landing-sections/${sectionKey}`, {
        section_title: formData.section_title,
        content: formData.content,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || '저장에 실패했습니다')
      }

      // 저장 후 dirty 상태 리셋
      form.reset(formData)
      onSaveSuccess?.()
    } catch (error) {
      const message = error instanceof Error ? error.message : '저장에 실패했습니다'
      setSaveError(message)
      onSaveError?.(message)
      console.error('Failed to save landing section:', error)
    } finally {
      setIsSaving(false)
    }
  }, [sectionKey, form, isReadOnly, onSaveSuccess, onSaveError])

  /**
   * 취소 핸들러
   *
   * 변경사항이 있으면 확인 후 목록으로 이동
   */
  const handleCancel = useCallback(() => {
    if (form.formState.isDirty) {
      if (!confirm('저장되지 않은 변경사항이 있습니다. 정말 나가시겠습니까?')) {
        return
      }
    }
    router.push('/admin/landing-sections')
  }, [form.formState.isDirty, router])

  return {
    form,
    isSaving,
    saveError,
    handleSave,
    handleCancel,
    isDirty: form.formState.isDirty,
    isReadOnly,
  }
}
