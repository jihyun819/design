/**
 * User Service Layer
 *
 * SOLID 원칙 적용:
 * - D (Dependency Inversion): 컴포넌트가 구체적인 구현이 아닌 추상화된 서비스에 의존
 * - S (Single Responsibility): API 호출 로직만 담당
 */

import { adminApi } from '@/lib/api-client'
import type { AdminUserView } from '@/types/admin'

// ============================================
// Types
// ============================================

export interface ServiceResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export interface UserListResponse {
  users: AdminUserView[]
}

// ============================================
// User Service Functions
// ============================================

/**
 * 사용자 목록 조회 (관리자)
 */
export async function getUsers(): Promise<ServiceResponse<UserListResponse>> {
  try {
    const response = await adminApi.get('/api/admin/users')
    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '사용자 목록을 불러오지 못했습니다.',
      }
    }

    return {
      success: true,
      data: {
        users: data.users || [],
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
 * 사용자 상세 조회 (관리자)
 */
export async function getUser(userId: string): Promise<ServiceResponse<AdminUserView>> {
  try {
    const response = await adminApi.get(`/api/admin/users/${userId}`)
    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || '사용자 정보를 불러오지 못했습니다.',
      }
    }

    return {
      success: true,
      data: data.user,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '네트워크 오류가 발생했습니다.',
    }
  }
}
