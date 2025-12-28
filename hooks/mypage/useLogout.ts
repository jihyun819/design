'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { createClientSupabaseClient } from '@/lib/supabase/client'

// ============================================================================
// Types
// ============================================================================

export interface UseLogoutOptions {
  /** 로그아웃 후 리다이렉트 URL (기본값: '/') */
  redirectUrl?: string
}

export interface UseLogoutReturn {
  /** 로그아웃 중 */
  isLoggingOut: boolean
  /** 에러 메시지 */
  error: string | null
  /** 로그아웃 실행 */
  logout: () => Promise<void>
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 로그아웃 처리 훅 (Supabase + NextAuth 통합)
 *
 * @example
 * ```tsx
 * const { isLoggingOut, error, logout } = useLogout({ redirectUrl: '/' })
 *
 * return (
 *   <>
 *     <button onClick={logout} disabled={isLoggingOut}>
 *       {isLoggingOut ? '...' : '로그아웃'}
 *     </button>
 *     {error && <p className="text-red-500">{error}</p>}
 *   </>
 * )
 * ```
 */
export function useLogout(options: UseLogoutOptions = {}): UseLogoutReturn {
  const { redirectUrl = '/' } = options
  const router = useRouter()

  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const logout = useCallback(async () => {
    setIsLoggingOut(true)
    setError(null)

    try {
      // Supabase 로그아웃
      const supabase = createClientSupabaseClient()
      await supabase.auth.signOut()

      // NextAuth 로그아웃
      await signOut({ redirect: false })

      // 리다이렉트
      router.push(redirectUrl)
    } catch (err) {
      console.error('Logout error:', err)
      setError('로그아웃에 실패했습니다. 다시 시도해주세요.')
    } finally {
      setIsLoggingOut(false)
    }
  }, [redirectUrl, router])

  return {
    isLoggingOut,
    error,
    logout,
  }
}
