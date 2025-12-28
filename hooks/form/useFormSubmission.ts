'use client'

import { useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { UserInfoFormData, CustomAnswer } from '@/types/form'

// ============================================================================
// Types
// ============================================================================

export interface UseFormSubmissionOptions {
  /** 주문 ID */
  orderId: string | null
  /** 제출 성공 후 리다이렉트 딜레이 (ms, 기본값: 3000) */
  redirectDelay?: number
  /** 리다이렉트 URL (기본값: /mypage) */
  redirectUrl?: string
}

export interface UseFormSubmissionReturn {
  /** 제출 중 */
  isSubmitting: boolean
  /** 제출 완료 (성공 모달 표시용) */
  showSuccessModal: boolean
  /** 에러 메시지 */
  error: string | null
  /** 폼 제출 핸들러 */
  handleSubmit: (formData: UserInfoFormData, customAnswers: CustomAnswer[]) => Promise<void>
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 폼 제출 로직 훅
 * 폼 데이터 제출 + 성공 상태 관리 + 리다이렉트 처리
 *
 * @example
 * ```tsx
 * const { isSubmitting, showSuccessModal, error, handleSubmit } = useFormSubmission({
 *   orderId,
 *   redirectDelay: 3000,
 *   redirectUrl: '/mypage'
 * })
 *
 * if (showSuccessModal) return <SuccessModal />
 * return (
 *   <Form
 *     onSubmit={handleSubmit}
 *     isSubmitting={isSubmitting}
 *     error={error}
 *   />
 * )
 * ```
 */
export function useFormSubmission(options: UseFormSubmissionOptions): UseFormSubmissionReturn {
  const { orderId, redirectDelay = 3000, redirectUrl = '/mypage' } = options
  const router = useRouter()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Strict Mode 대응: 중복 제출 방지
  const isSubmittingRef = useRef(false)

  const handleSubmit = useCallback(async (
    formData: UserInfoFormData,
    customAnswers: CustomAnswer[]
  ) => {
    if (isSubmittingRef.current || !orderId) return
    isSubmittingRef.current = true

    setIsSubmitting(true)
    setError(null)

    try {
      const response = await fetch('/api/reports/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
          userInfo: formData,
          customAnswers,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || '정보 제출에 실패했습니다.')
      }

      // 성공 모달 표시
      setShowSuccessModal(true)

      // 지정된 시간 후 마이페이지로 이동
      setTimeout(() => {
        router.push(redirectUrl)
      }, redirectDelay)
    } catch (err) {
      console.error('Submit error:', err)
      setError(err instanceof Error ? err.message : '정보 제출 중 오류가 발생했습니다.')
      setIsSubmitting(false)
      isSubmittingRef.current = false
    }
    // 성공 시에는 isSubmitting 유지 (리다이렉트 대기)
  }, [orderId, redirectDelay, redirectUrl, router])

  return {
    isSubmitting,
    showSuccessModal,
    error,
    handleSubmit,
  }
}