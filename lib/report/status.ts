// 보고서 상태 관련 유틸리티

import { ReportStatus } from '@/types/report'

/**
 * 보고서 상태를 한국어로 변환
 */
export function getReportStatusText(status: ReportStatus): string {
  const statusMap: Record<ReportStatus, string> = {
    pending: '대기 중',
    processing: '생성 중',
    completed: '완료',
    failed: '실패'
  }

  return statusMap[status] || '알 수 없음'
}

/**
 * 보고서 상태에 따른 색상 클래스 반환 (Tailwind CSS)
 */
export function getReportStatusColor(status: ReportStatus): string {
  const colorMap: Record<ReportStatus, string> = {
    pending: 'bg-gray-100 text-gray-800 border-gray-300',
    processing: 'bg-blue-100 text-blue-800 border-blue-300',
    completed: 'bg-green-100 text-green-800 border-green-300',
    failed: 'bg-red-100 text-red-800 border-red-300'
  }

  return colorMap[status] || 'bg-gray-100 text-gray-800'
}

/**
 * 보고서 상태에 따른 아이콘 이모지 반환
 */
export function getReportStatusIcon(status: ReportStatus): string {
  const iconMap: Record<ReportStatus, string> = {
    pending: '⏳',
    processing: '🔄',
    completed: '✅',
    failed: '❌'
  }

  return iconMap[status] || '❓'
}

/**
 * 보고서 상태에 따른 설명 메시지
 */
export function getReportStatusDescription(status: ReportStatus): string {
  const descriptionMap: Record<ReportStatus, string> = {
    pending: '보고서 생성 대기 중입니다.',
    processing: '보고서를 생성하고 있습니다. 잠시만 기다려주세요.',
    completed: '보고서가 완성되었습니다. 확인해보세요!',
    failed: '보고서 생성에 실패했습니다. 고객센터에 문의해주세요.'
  }

  return descriptionMap[status] || '상태를 알 수 없습니다.'
}

/**
 * 재열람 기간이 유효한지 확인
 */
export function isReopenValid(reopenUntil: string | null | undefined): boolean {
  if (!reopenUntil) return false

  const reopenDate = new Date(reopenUntil)
  const now = new Date()

  return reopenDate > now
}

/**
 * 재열람 기간 남은 일수 계산
 */
export function getReopenRemainingDays(reopenUntil: string | null | undefined): number {
  if (!reopenUntil) return 0

  const reopenDate = new Date(reopenUntil)
  const now = new Date()

  const diff = reopenDate.getTime() - now.getTime()
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))

  return days > 0 ? days : 0
}

/**
 * 보고서 접근 가능 여부 확인
 */
export function canAccessReport(status: ReportStatus, reopenUntil: string | null | undefined): boolean {
  if (status !== 'completed') return false
  return isReopenValid(reopenUntil)
}
