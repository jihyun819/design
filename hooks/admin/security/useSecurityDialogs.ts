'use client'

import { useState, useCallback } from 'react'
import type { SuspiciousActivity } from './useSuspiciousActivities'

// ============================================================================
// Types
// ============================================================================

export interface UseSecurityDialogsReturn {
  /** 차단 다이얼로그 열림 여부 */
  isBlockDialogOpen: boolean
  /** 상세 다이얼로그 열림 여부 */
  isDetailDialogOpen: boolean
  /** 선택된 의심 활동 */
  selectedActivity: SuspiciousActivity | null
  /** 차단 다이얼로그 열기 */
  openBlockDialog: () => void
  /** 차단 다이얼로그 닫기 */
  closeBlockDialog: () => void
  /** 상세 다이얼로그 열기 (활동 선택) */
  openDetailDialog: (activity: SuspiciousActivity) => void
  /** 상세 다이얼로그 닫기 */
  closeDetailDialog: () => void
}

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * 보안 관리 다이얼로그 상태 관리 훅
 *
 * @example
 * ```tsx
 * const {
 *   isBlockDialogOpen,
 *   isDetailDialogOpen,
 *   selectedActivity,
 *   openBlockDialog,
 *   closeBlockDialog,
 *   openDetailDialog,
 *   closeDetailDialog,
 * } = useSecurityDialogs()
 * ```
 */
export function useSecurityDialogs(): UseSecurityDialogsReturn {
  const [isBlockDialogOpen, setIsBlockDialogOpen] = useState(false)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [selectedActivity, setSelectedActivity] = useState<SuspiciousActivity | null>(null)

  const openBlockDialog = useCallback(() => {
    setIsBlockDialogOpen(true)
  }, [])

  const closeBlockDialog = useCallback(() => {
    setIsBlockDialogOpen(false)
  }, [])

  const openDetailDialog = useCallback((activity: SuspiciousActivity) => {
    setSelectedActivity(activity)
    setIsDetailDialogOpen(true)
  }, [])

  const closeDetailDialog = useCallback(() => {
    setIsDetailDialogOpen(false)
    setSelectedActivity(null)
  }, [])

  return {
    isBlockDialogOpen,
    isDetailDialogOpen,
    selectedActivity,
    openBlockDialog,
    closeBlockDialog,
    openDetailDialog,
    closeDetailDialog,
  }
}