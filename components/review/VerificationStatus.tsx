'use client'

import { memo } from 'react'
import { Clock, Loader2, CheckCircle, XCircle, Eye, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * 리뷰 검증 상태 타입
 */
export type ReviewVerificationStatus =
  | 'pending'
  | 'pending_verification'
  | 'verified'
  | 'manual_review'
  | 'approved'
  | 'rejected'

/**
 * VerificationStatus 컴포넌트 Props
 */
export interface VerificationStatusProps {
  /** 검증 상태 */
  status: ReviewVerificationStatus
  /** 설명 표시 여부 */
  showDescription?: boolean
  /** 예상 소요 시간 (검증중 상태에서만 표시) */
  estimatedTime?: string
  /** 크기 */
  size?: 'sm' | 'md' | 'lg'
  /** 추가 클래스명 */
  className?: string
}

/**
 * 상태별 스타일 및 텍스트 설정
 */
const STATUS_CONFIG: Record<
  ReviewVerificationStatus,
  {
    label: string
    description: string
    bgColor: string
    textColor: string
    borderColor: string
    iconTestId: string
  }
> = {
  pending: {
    label: '대기중',
    description: '리뷰가 등록되었습니다. 곧 검증이 시작됩니다.',
    bgColor: 'bg-yellow-500/10',
    textColor: 'text-yellow-400',
    borderColor: 'border-yellow-500/30',
    iconTestId: 'status-icon-pending',
  },
  pending_verification: {
    label: '검증중',
    description: '블로그 글을 확인하고 있습니다.',
    bgColor: 'bg-blue-500/10',
    textColor: 'text-blue-400',
    borderColor: 'border-blue-500/30',
    iconTestId: 'status-spinner',
  },
  verified: {
    label: '검증 완료',
    description: '블로그 글이 확인되었습니다. 관리자 승인을 기다리고 있습니다.',
    bgColor: 'bg-green-500/10',
    textColor: 'text-green-400',
    borderColor: 'border-green-500/30',
    iconTestId: 'status-icon-verified',
  },
  manual_review: {
    label: '수동 검토 필요',
    description: '추가 확인이 필요합니다. 관리자가 직접 검토할 예정입니다.',
    bgColor: 'bg-orange-500/10',
    textColor: 'text-orange-400',
    borderColor: 'border-orange-500/30',
    iconTestId: 'status-icon-manual',
  },
  approved: {
    label: '승인됨',
    description: '리뷰가 승인되었습니다. 캐시백이 곧 지급됩니다.',
    bgColor: 'bg-green-500/10',
    textColor: 'text-green-400',
    borderColor: 'border-green-500/30',
    iconTestId: 'status-icon-approved',
  },
  rejected: {
    label: '거절됨',
    description: '리뷰가 거절되었습니다. 사유를 확인해주세요.',
    bgColor: 'bg-red-500/10',
    textColor: 'text-red-400',
    borderColor: 'border-red-500/30',
    iconTestId: 'status-icon-rejected',
  },
}

/**
 * 상태별 아이콘 렌더링
 */
function StatusIcon({
  status,
  size,
}: {
  status: ReviewVerificationStatus
  size: 'sm' | 'md' | 'lg'
}) {
  const config = STATUS_CONFIG[status]
  const iconSize = size === 'sm' ? 'size-3' : size === 'lg' ? 'size-5' : 'size-4'

  switch (status) {
    case 'pending':
      return (
        <Clock
          className={cn(iconSize, config.textColor)}
          data-testid={config.iconTestId}
        />
      )
    case 'pending_verification':
      return (
        <Loader2
          className={cn(iconSize, config.textColor, 'animate-spin')}
          data-testid={config.iconTestId}
        />
      )
    case 'verified':
      return (
        <CheckCircle
          className={cn(iconSize, config.textColor)}
          data-testid={config.iconTestId}
        />
      )
    case 'manual_review':
      return (
        <Eye
          className={cn(iconSize, config.textColor)}
          data-testid={config.iconTestId}
        />
      )
    case 'approved':
      return (
        <CheckCircle2
          className={cn(iconSize, config.textColor)}
          data-testid={config.iconTestId}
        />
      )
    case 'rejected':
      return (
        <XCircle
          className={cn(iconSize, config.textColor)}
          data-testid={config.iconTestId}
        />
      )
  }
}

/**
 * 검증 상태 표시 컴포넌트
 *
 * 리뷰의 검증 상태를 시각적으로 표시합니다.
 * - pending: 노란색 배지 + 시계 아이콘
 * - pending_verification: 파란색 배지 + 스피너
 * - verified: 초록색 배지 + 체크 아이콘
 * - manual_review: 주황색 배지 + 눈 아이콘
 * - approved: 초록색 배지 + 체크 서클 아이콘
 * - rejected: 빨간색 배지 + X 서클 아이콘
 */
export const VerificationStatus = memo(function VerificationStatus({
  status,
  showDescription = false,
  estimatedTime,
  size = 'md',
  className,
}: VerificationStatusProps) {
  const config = STATUS_CONFIG[status]

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-3 py-1 gap-1.5',
    lg: 'text-base px-4 py-1.5 gap-2',
  }

  return (
    <div
      data-testid="verification-status"
      data-status={status}
      data-size={size}
      className={cn('flex flex-col', className)}
    >
      {/* 상태 배지 */}
      <div
        className={cn(
          'inline-flex items-center rounded-full border font-medium w-fit',
          config.bgColor,
          config.borderColor,
          config.textColor,
          sizeClasses[size]
        )}
        data-status={status}
      >
        <StatusIcon status={status} size={size} />
        <span>{config.label}</span>
      </div>

      {/* 설명 */}
      {showDescription && (
        <div className="mt-2 text-sm text-[#9B9BAB]">
          <p>{config.description}</p>
          {status === 'pending_verification' && estimatedTime && (
            <p className="mt-1 text-xs opacity-75">
              예상 소요 시간: {estimatedTime}
            </p>
          )}
        </div>
      )}
    </div>
  )
})

VerificationStatus.displayName = 'VerificationStatus'
