'use client'

/**
 * usePointGrant Hook
 *
 * 포인트 지급/회수 다이얼로그 상태 관리
 */

import { useState, useCallback } from 'react'
import type { AdminPointUser } from '@/types/admin'

// =============================================================================
// Types
// =============================================================================

export interface UsePointGrantOptions {
  /** 지급 성공 후 콜백 */
  onGrantSuccess: () => Promise<void>
}

export interface UsePointGrantReturn {
  /** 다이얼로그 열림 상태 */
  isDialogOpen: boolean
  /** 다이얼로그 열림 상태 설정 */
  setIsDialogOpen: (open: boolean) => void
  /** 선택된 사용자 */
  selectedUser: AdminPointUser | null
  /** 지급 금액 */
  grantAmount: string
  /** 지급 금액 설정 */
  setGrantAmount: (amount: string) => void
  /** 사유 */
  grantReason: string
  /** 사유 설정 */
  setGrantReason: (reason: string) => void
  /** 회수 모드 여부 */
  isDeduction: boolean
  /** 처리 중 상태 */
  isGranting: boolean
  /** 지급 다이얼로그 열기 */
  openGrantDialog: (user: AdminPointUser, deduction: boolean) => void
  /** 지급/회수 처리 */
  handleGrantPoints: () => Promise<void>
  /** 다이얼로그 초기화 */
  resetDialog: () => void
}

// =============================================================================
// Hook Implementation
// =============================================================================

/**
 * 포인트 지급/회수 훅
 *
 * @example
 * ```tsx
 * const { isDialogOpen, handleGrantPoints, openGrantDialog } = usePointGrant({
 *   onGrantSuccess: async () => {
 *     await fetchUsers()
 *     await fetchTransactions()
 *   }
 * })
 * ```
 */
export function usePointGrant({ onGrantSuccess }: UsePointGrantOptions): UsePointGrantReturn {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<AdminPointUser | null>(null)
  const [grantAmount, setGrantAmount] = useState('')
  const [grantReason, setGrantReason] = useState('')
  const [isDeduction, setIsDeduction] = useState(false)
  const [isGranting, setIsGranting] = useState(false)

  const resetDialog = useCallback(() => {
    setSelectedUser(null)
    setGrantAmount('')
    setGrantReason('')
    setIsDeduction(false)
  }, [])

  const openGrantDialog = useCallback((user: AdminPointUser, deduction: boolean) => {
    setSelectedUser(user)
    setIsDeduction(deduction)
    setIsDialogOpen(true)
  }, [])

  const handleGrantPoints = useCallback(async () => {
    if (!selectedUser || !grantAmount || !grantReason) return

    try {
      setIsGranting(true)

      const response = await fetch('/api/admin/points/grant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: selectedUser.id,
          amount: parseInt(grantAmount),
          reason: grantReason,
          is_deduction: isDeduction,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to grant points')
      }

      await onGrantSuccess()
      setIsDialogOpen(false)
      resetDialog()
    } catch (err) {
      console.error('Error granting points:', err)
      alert(err instanceof Error ? err.message : '포인트 처리에 실패했습니다')
    } finally {
      setIsGranting(false)
    }
  }, [selectedUser, grantAmount, grantReason, isDeduction, onGrantSuccess, resetDialog])

  return {
    isDialogOpen,
    setIsDialogOpen,
    selectedUser,
    grantAmount,
    setGrantAmount,
    grantReason,
    setGrantReason,
    isDeduction,
    isGranting,
    openGrantDialog,
    handleGrantPoints,
    resetDialog,
  }
}
