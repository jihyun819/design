'use client'

import { useState, useEffect } from 'react'

export interface UseGiftshopBalanceOptions {
  isAuthLoading: boolean
  isLoggedIn: boolean
}

export interface UseGiftshopBalanceReturn {
  balance: number
  setBalance: (balance: number) => void
}

/**
 * 포인트 잔액 관리 훅
 */
export function useGiftshopBalance({
  isAuthLoading,
  isLoggedIn,
}: UseGiftshopBalanceOptions): UseGiftshopBalanceReturn {
  const [balance, setBalance] = useState<number>(0)

  useEffect(() => {
    if (isAuthLoading || !isLoggedIn) return

    const fetchBalance = async () => {
      try {
        const balanceRes = await fetch('/api/points/balance')
        if (balanceRes.ok) {
          const balanceData = await balanceRes.json()
          setBalance(balanceData.balance || 0)
        }
      } catch (error) {
        console.error('Fetch balance error:', error)
      }
    }

    fetchBalance()
  }, [isAuthLoading, isLoggedIn])

  return {
    balance,
    setBalance,
  }
}
