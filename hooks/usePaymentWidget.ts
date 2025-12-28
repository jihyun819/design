'use client'

/**
 * usePaymentWidget
 *
 * 결제 위젯 커스텀 훅 (Presentation Layer)
 * - Clean Architecture Use Cases 연동
 * - 위젯 초기화 및 결제 요청 관리
 * - Strict Mode 대응 (중복 실행 방지)
 *
 * @example
 * const { isReady, error, requestPayment, alert } = usePaymentWidget({
 *   productId: 'basic',
 *   amount: 29000,
 *   orderName: '기본 보고서',
 * })
 */

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Result } from '@/shared/result'
import { DomainError } from '@/domain/errors'
import type { TossPaymentWidgets, PaymentMethodsWidget } from '@/types/tosspayments'
import { TossWidgetGateway } from '@/infrastructure/payment/TossWidgetGateway'
import {
  InitializeWidgetUseCase,
  PaymentInfo,
  PreparePaymentFn,
} from '@/application/payment/usecases/InitializeWidgetUseCase'
import {
  RequestPaymentUseCase,
  PaymentMethodNotSelectedError,
} from '@/application/payment/usecases/RequestPaymentUseCase'

// ============================================================================
// Types
// ============================================================================

/**
 * 훅 옵션
 */
export interface UsePaymentWidgetOptions {
  /** 상품 ID */
  productId: string | null
  /** 결제 금액 */
  amount: string | null
  /** 주문명 */
  orderName: string | null
}

/**
 * 위젯 상태 Phase
 */
export type WidgetPhase =
  | 'idle'
  | 'preparing'
  | 'loading'
  | 'rendering'
  | 'ready'
  | 'error'

/**
 * 알림 상태
 */
export interface AlertState {
  show: boolean
  message: string
}

/**
 * 결제 요청 결과
 */
export interface PaymentRequestResult {
  success: boolean
  error?: string
  isValidationError?: boolean
}

/**
 * 훅 반환값
 */
export interface UsePaymentWidgetReturn {
  /** 현재 Phase */
  phase: WidgetPhase
  /** 준비 완료 여부 */
  isReady: boolean
  /** 에러 메시지 */
  error: string | null
  /** 로딩 중 여부 */
  loading: boolean
  /** 결제 처리 중 여부 */
  processing: boolean
  /** 결제 정보 */
  paymentInfo: PaymentInfo | null
  /** 결제 요청 함수 */
  requestPayment: () => Promise<PaymentRequestResult>
  /** 알림 상태 */
  alert: AlertState & { dismiss: () => void }
}

// ============================================================================
// Default Prepare Payment Function (API 호출)
// ============================================================================

/**
 * 기본 결제 준비 API 호출 함수
 */
const defaultPreparePayment: PreparePaymentFn = async (params) => {
  try {
    const response = await fetch('/api/payment/prepare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    })

    if (!response.ok) {
      const errorData = await response.json()
      return Result.err(new PreparePaymentError(errorData.error || '결제 준비에 실패했습니다.'))
    }

    const data = await response.json()
    return Result.ok({
      orderId: data.orderId,
      customerKey: data.customerKey,
      amount: params.amount,
      orderName: params.orderName,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : '결제 준비 중 오류가 발생했습니다.'
    return Result.err(new PreparePaymentError(message))
  }
}

/**
 * 결제 준비 에러
 */
class PreparePaymentError extends DomainError {
  readonly code = 'PREPARE_PAYMENT_ERROR'
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 결제 위젯 커스텀 훅
 *
 * Clean Architecture 기반으로 결제 위젯을 관리합니다.
 * - InitializeWidgetUseCase: 위젯 초기화
 * - RequestPaymentUseCase: 결제 요청
 */
export function usePaymentWidget(
  options: UsePaymentWidgetOptions
): UsePaymentWidgetReturn {
  const { productId, amount, orderName } = options

  // ============================================================================
  // State
  // ============================================================================

  const [phase, setPhase] = useState<WidgetPhase>('idle')
  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo | null>(null)
  const [alert, setAlert] = useState<AlertState>({ show: false, message: '' })

  // ============================================================================
  // Refs (Strict Mode 대응)
  // ============================================================================

  const isInitializingRef = useRef(false)
  const widgetsRef = useRef<TossPaymentWidgets | null>(null)
  const paymentMethodsWidgetRef = useRef<PaymentMethodsWidget | null>(null)

  // ============================================================================
  // Use Cases (의존성 주입)
  // ============================================================================

  const widgetGateway = useMemo(() => new TossWidgetGateway(), [])

  const initializeWidgetUseCase = useMemo(
    () => new InitializeWidgetUseCase(widgetGateway, defaultPreparePayment),
    [widgetGateway]
  )

  const requestPaymentUseCase = useMemo(
    () => new RequestPaymentUseCase(widgetGateway),
    [widgetGateway]
  )

  // ============================================================================
  // 위젯 초기화 Effect
  // ============================================================================

  useEffect(() => {
    // 초기 로드 상태: 모든 값이 null이면 아직 URL 파라미터가 로드되지 않은 상태
    const isInitialLoad = productId === null && amount === null && orderName === null
    if (isInitialLoad) {
      return // 초기 로드 중이므로 대기
    }

    // 필수 값 검증: 하나라도 비어있으면 잘못된 파라미터
    if (!productId || !amount || !orderName) {
      setError('결제 정보가 올바르지 않습니다. 상품, 금액, 주문명이 필요합니다.')
      setPhase('error')
      return
    }

    // amount NaN 조기 검증
    const parsedAmount = parseInt(amount, 10)
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('결제 금액이 올바르지 않습니다.')
      setPhase('error')
      return
    }

    // Strict Mode 중복 실행 방지
    if (isInitializingRef.current) {
      console.log('[usePaymentWidget] Already initializing, skipping...')
      return
    }

    isInitializingRef.current = true

    const initialize = async () => {
      setPhase('preparing')

      const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY?.trim()
      if (!clientKey) {
        setError('결제 설정이 올바르지 않습니다.')
        setPhase('error')
        return
      }

      setPhase('loading')

      const result = await initializeWidgetUseCase.execute({
        productId,
        amount: parsedAmount, // 이미 검증된 값 사용
        orderName,
        clientKey,
        selector: '#payment-widget',
      })

      result.match({
        ok: (output) => {
          widgetsRef.current = output.widgets
          paymentMethodsWidgetRef.current = output.paymentMethodsWidget
          setPaymentInfo(output.paymentInfo)
          setPhase('ready')
          console.log('[usePaymentWidget] Widget initialized successfully')
        },
        err: (domainError) => {
          console.error('[usePaymentWidget] Initialization error:', domainError)
          setError(domainError.message)
          setPhase('error')
        },
      })
    }

    initialize()
  }, [productId, amount, orderName, initializeWidgetUseCase])

  // ============================================================================
  // 결제 요청 함수
  // ============================================================================

  const requestPayment = useCallback(async (): Promise<PaymentRequestResult> => {
    const widgets = widgetsRef.current
    const paymentMethodsWidget = paymentMethodsWidgetRef.current

    if (!widgets || !paymentMethodsWidget || !paymentInfo) {
      return {
        success: false,
        error: '결제 위젯이 준비되지 않았습니다.',
        isValidationError: false,
      }
    }

    setProcessing(true)

    // 실패 URL에 재시도 파라미터 포함
    const failUrl = new URL(`${window.location.origin}/payment/fail`)
    failUrl.searchParams.set('productId', productId || '')
    failUrl.searchParams.set('amount', amount || '')
    failUrl.searchParams.set('orderName', orderName || '')

    const result = await requestPaymentUseCase.execute({
      widgets,
      paymentMethodsWidget,
      orderId: paymentInfo.orderId,
      orderName: paymentInfo.orderName,
      successUrl: `${window.location.origin}/payment/success`,
      failUrl: failUrl.toString(),
    })

    setProcessing(false)

    if (result.isOk()) {
      return { success: true }
    }

    const domainError = result.getError()
    console.error('[usePaymentWidget] Payment request error:', domainError)

    // 결제 수단 미선택 에러는 Dialog로 표시
    if (domainError instanceof PaymentMethodNotSelectedError) {
      setAlert({ show: true, message: domainError.message })
      return {
        success: false,
        error: domainError.message,
        isValidationError: true,
      }
    }

    // 사용자 취소 또는 validation 에러
    const isValidationError =
      domainError.message.includes('선택') ||
      domainError.message.includes('입력') ||
      domainError.message.includes('카드') ||
      domainError.message.includes('취소')

    if (isValidationError) {
      setAlert({ show: true, message: domainError.message })
      return {
        success: false,
        error: domainError.message,
        isValidationError: true,
      }
    }

    // 심각한 에러는 에러 화면으로
    setError(domainError.message)
    setPhase('error')
    return {
      success: false,
      error: domainError.message,
      isValidationError: false,
    }
  }, [productId, amount, orderName, paymentInfo, requestPaymentUseCase])

  // ============================================================================
  // Alert dismiss
  // ============================================================================

  const dismissAlert = useCallback(() => {
    setAlert({ show: false, message: '' })
  }, [])

  // ============================================================================
  // Return
  // ============================================================================

  return {
    phase,
    isReady: phase === 'ready',
    error,
    loading: phase === 'preparing' || phase === 'loading' || phase === 'rendering',
    processing,
    paymentInfo,
    requestPayment,
    alert: {
      show: alert.show,
      message: alert.message,
      dismiss: dismissAlert,
    },
  }
}
