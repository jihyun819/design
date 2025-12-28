'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { createClientSupabaseClient } from '@/lib/supabase/client'
import { CustomQuestion } from '@/types/question'

// ============================================================================
// Types
// ============================================================================

export interface UseFormFlowOptions {
  /** 주문 ID (URL 파라미터) */
  orderId: string | null
}

export interface UseFormFlowReturn {
  /** 초기 로딩 중 (인증 + 결제 검증) */
  isLoading: boolean
  /** 선택 질문 로딩 중 */
  isLoadingQuestions: boolean
  /** 에러 메시지 */
  error: string | null
  /** 인증된 사용자 ID */
  userId: string | null
  /** 선택 질문 목록 */
  questions: CustomQuestion[]
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 폼 페이지 초기화 플로우 훅
 * 인증 체크 + 주문 검증 + 선택 질문 로드를 통합 관리
 *
 * @example
 * ```tsx
 * const { isLoading, error, userId, questions, isLoadingQuestions } = useFormFlow({
 *   orderId
 * })
 *
 * if (isLoading) return <LoadingScreen />
 * if (error) return <ErrorScreen error={error} />
 * return <Form userId={userId} questions={questions} />
 * ```
 */
export function useFormFlow(options: UseFormFlowOptions): UseFormFlowReturn {
  const { orderId } = options
  const router = useRouter()
  const { data: nextAuthSession, status: nextAuthStatus } = useSession()

  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [questions, setQuestions] = useState<CustomQuestion[]>([])

  // Strict Mode 대응: 중복 요청 방지
  const isCheckingAuthRef = useRef(false)
  const isFetchingQuestionsRef = useRef(false)

  // 인증 체크 + 결제 검증
  const checkAuthAndPayment = useCallback(async () => {
    if (isCheckingAuthRef.current) return
    isCheckingAuthRef.current = true

    try {
      if (!orderId) {
        setError('주문 정보가 없습니다.')
        setIsLoading(false)
        return
      }

      const supabase = createClientSupabaseClient()

      // 1. Supabase Auth 체크 (Google, Kakao)
      let currentUserId: string | null = null
      const { data: { user: supabaseUser } } = await supabase.auth.getUser()

      if (supabaseUser) {
        currentUserId = supabaseUser.id
      } else if (nextAuthSession?.user?.id) {
        // 2. NextAuth 세션 체크 (Naver)
        currentUserId = nextAuthSession.user.id
      }

      if (!currentUserId) {
        // 로그인 안 된 경우 홈으로 리다이렉트 (로그인 모달 표시)
        router.push(`/?auth=true&redirect=/form?orderId=${orderId}`)
        return
      }

      setUserId(currentUserId)

      // 결제 확인
      const { data: payment, error: paymentError } = await supabase
        .from('payments')
        .select('id, status, user_id')
        .eq('order_id', orderId)
        .single()

      if (paymentError || !payment) {
        setError('결제 정보를 찾을 수 없습니다.')
        setIsLoading(false)
        return
      }

      if (payment.user_id !== currentUserId) {
        setError('본인의 결제가 아닙니다.')
        setIsLoading(false)
        return
      }

      if (payment.status !== 'completed') {
        setError('결제가 완료되지 않았습니다.')
        setIsLoading(false)
        return
      }

      // 중복 제출 확인 (이미 customer_info가 있는지 체크)
      const { data: existingInfo } = await supabase
        .from('customer_info')
        .select('id')
        .eq('payment_id', payment.id)
        .maybeSingle()

      if (existingInfo) {
        setError('이미 정보를 제출하셨습니다. 마이페이지에서 확인해주세요.')
        setIsLoading(false)
        return
      }

      setIsLoading(false)
    } catch (err) {
      console.error('Auth check error:', err)
      setError('인증 확인 중 오류가 발생했습니다.')
      setIsLoading(false)
    } finally {
      isCheckingAuthRef.current = false
    }
  }, [orderId, router, nextAuthSession])

  // 선택 질문 로드
  const fetchQuestions = useCallback(async () => {
    if (isFetchingQuestionsRef.current) return
    isFetchingQuestionsRef.current = true

    try {
      const response = await fetch('/api/questions')

      if (response.ok) {
        const data = await response.json()
        const loadedQuestions = data.questions || []
        console.log('[선택질문] 로드 성공:', loadedQuestions.length, '개')
        setQuestions(loadedQuestions)
      } else {
        // API 오류 시에도 로깅
        const errorData = await response.json().catch(() => ({}))
        console.error('[선택질문] API 오류:', response.status, errorData)
        setQuestions([]) // 명시적으로 빈 배열 설정
      }
    } catch (err) {
      console.error('[선택질문] 네트워크 오류:', err)
      setQuestions([]) // 명시적으로 빈 배열 설정
    } finally {
      setIsLoadingQuestions(false)
      isFetchingQuestionsRef.current = false
    }
  }, [])

  // 인증 체크 (NextAuth 세션 로딩 완료 후)
  useEffect(() => {
    if (nextAuthStatus === 'loading') return
    checkAuthAndPayment()
  }, [nextAuthStatus, checkAuthAndPayment])

  // 선택 질문 로드 (마운트 시)
  useEffect(() => {
    fetchQuestions()
  }, [fetchQuestions])

  return {
    isLoading,
    isLoadingQuestions,
    error,
    userId,
    questions,
  }
}