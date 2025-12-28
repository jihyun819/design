'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface UsePointBalanceOptions {
  /** 인증 상태 (의존성 주입) */
  isAuthenticated: boolean
}

export interface UsePointBalanceReturn {
  /** 로딩 중 */
  isLoading: boolean
  /** 포인트 잔액 */
  balance: number
  /** 에러 */
  error: string | null
  /** 재조회 */
  refetch: () => Promise<void>
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 마이페이지 포인트 잔액 조회 훅
 *
 * @example
 * ```tsx
 * const { balance, isLoading } = usePointBalance({
 *   isAuthenticated: true
 * })
 *
 * return <PointsCard balance={balance} isLoading={isLoading} />
 * ```
 */
export function usePointBalance(options: UsePointBalanceOptions): UsePointBalanceReturn {
  const { isAuthenticated } = options

  const [isLoading, setIsLoading] = useState(false)
  const [balance, setBalance] = useState(0)
  const [error, setError] = useState<string | null>(null)

  // Strict Mode 대응
  const isFetchingRef = useRef(false)

  const fetchBalance = useCallback(async () => {
    if (isFetchingRef.current || !isAuthenticated) return
    isFetchingRef.current = true

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/points/balance')

      if (response.ok) {
        const data = await response.json()
        setBalance(data.balance || 0)
      } else {
        throw new Error('포인트 조회 실패')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '포인트 조회 중 오류')
      console.error('Fetch point balance error:', err)
    } finally {
      setIsLoading(false)
      isFetchingRef.current = false
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (isAuthenticated) {
      fetchBalance()
    }
  }, [isAuthenticated, fetchBalance])

  return {
    isLoading,
    balance,
    error,
    refetch: fetchBalance,
  }
}
