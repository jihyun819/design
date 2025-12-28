'use client'

/**
 * usePointTransactions Hook
 *
 * 포인트 거래 내역 조회 및 필터링
 */

import { useState, useCallback } from 'react'
import type { AdminPointTransaction } from '@/types/admin'

// =============================================================================
// Types
// =============================================================================

export interface UsePointTransactionsReturn {
  /** 거래 내역 */
  transactions: AdminPointTransaction[]
  /** 로딩 상태 */
  isLoading: boolean
  /** 필터 타입 */
  filterType: string
  /** 필터 타입 설정 */
  setFilterType: (type: string) => void
  /** 현재 페이지 */
  page: number
  /** 페이지 설정 */
  setPage: (page: number) => void
  /** 총 페이지 수 */
  totalPages: number
  /** 거래 내역 조회 */
  fetchTransactions: (page?: number, type?: string) => Promise<void>
}

// =============================================================================
// Hook Implementation
// =============================================================================

/**
 * 포인트 거래 내역 조회 훅
 *
 * @example
 * ```tsx
 * const { transactions, isLoading, page, setPage } = usePointTransactions()
 * ```
 */
export function usePointTransactions(): UsePointTransactionsReturn {
  const [transactions, setTransactions] = useState<AdminPointTransaction[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [filterType, setFilterType] = useState('all')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchTransactions = useCallback(async (pageNum: number = 1, type?: string) => {
    try {
      setIsLoading(true)

      const params = new URLSearchParams({
        page: pageNum.toString(),
        limit: '20',
      })

      const typeToUse = type ?? filterType
      if (typeToUse && typeToUse !== 'all') {
        params.append('type', typeToUse)
      }

      const response = await fetch(`/api/admin/points/transactions?${params}`)
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch transactions')
      }

      setTransactions(data.transactions)
      setTotalPages(data.pagination.total_pages)
    } catch (err) {
      console.error('Error fetching transactions:', err)
    } finally {
      setIsLoading(false)
    }
  }, [filterType])

  return {
    transactions,
    isLoading,
    filterType,
    setFilterType,
    page,
    setPage,
    totalPages,
    fetchTransactions,
  }
}
