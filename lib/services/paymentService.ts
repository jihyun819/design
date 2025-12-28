/**
 * Payment Service Layer
 *
 * SOLID 원칙 적용:
 * - D (Dependency Inversion): 컴포넌트가 구체적인 구현이 아닌 추상화된 서비스에 의존
 * - S (Single Responsibility): API 호출 로직만 담당
 */

import { adminApi } from '@/lib/api-client'
import type { AdminPaymentView } from '@/types/admin'

// ============================================
// Types
// ============================================

export interface ServiceResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export interface PaymentListResponse {
  payments: AdminPaymentView[]
}

// ============================================
// Payment Service Functions
// ============================================

/**
 * 결제 목록 조회 (관리자)
 */
export async function getPayments(): Promise<ServiceResponse<PaymentListResponse>> {
  try {
    const response = await adminApi.get('/api/admin/payments')
    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '결제 목록을 불러오지 못했습니다.',
      }
    }

    return {
      success: true,
      data: {
        payments: data.payments || [],
      },
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}

/**
 * 결제 상세 조회 (관리자)
 */
export async function getPayment(paymentId: string): Promise<ServiceResponse<AdminPaymentView>> {
  try {
    const response = await adminApi.get(`/api/admin/payments/${paymentId}`)
    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '결제 정보를 불러오지 못했습니다.',
      }
    }

    return {
      success: true,
      data: data.payment,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}

/**
 * 결제 취소 (관리자)
 */
export async function cancelPayment(
  paymentId: string,
  reason?: string
): Promise<ServiceResponse<void>> {
  try {
    const response = await adminApi.post(`/api/admin/payments/${paymentId}/cancel`, {
      reason,
    })
    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '결제 취소에 실패했습니다.',
      }
    }

    return {
      success: true,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}
