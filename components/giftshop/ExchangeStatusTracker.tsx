'use client'

/**
 * ExchangeStatusTracker 컴포넌트
 *
 * 기프티콘 교환 상태 추적 카드 (럭키베리 다크 테마)
 */

import React from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui-base/button'
import { Gift, RefreshCw, CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ExchangeStatusTrackerProps, ExchangeStatus } from '@/types/giftshop'
import { EXCHANGE_STATUS_LABELS } from '@/types/giftshop'

// 상태별 스타일 및 아이콘 (다크 테마)
const STATUS_CONFIG: Record<
  ExchangeStatus,
  {
    icon: typeof CheckCircle
    bgColor: string
    textColor: string
    borderColor: string
    iconColor: string
  }
> = {
  pending: {
    icon: Clock,
    bgColor: 'bg-yellow-500/10',
    textColor: 'text-yellow-400',
    borderColor: 'border-l-yellow-500',
    iconColor: 'text-yellow-400',
  },
  processing: {
    icon: RefreshCw,
    bgColor: 'bg-blue-500/10',
    textColor: 'text-blue-400',
    borderColor: 'border-l-blue-500',
    iconColor: 'text-blue-400',
  },
  completed: {
    icon: CheckCircle,
    bgColor: 'bg-green-500/10',
    textColor: 'text-green-400',
    borderColor: 'border-l-green-500',
    iconColor: 'text-green-400',
  },
  failed: {
    icon: XCircle,
    bgColor: 'bg-red-500/10',
    textColor: 'text-red-400',
    borderColor: 'border-l-red-500',
    iconColor: 'text-red-400',
  },
}

// 전화번호 마스킹 함수
function maskPhoneNumber(phone: string): string {
  if (phone.length === 11) {
    return `${phone.slice(0, 3)}-****-${phone.slice(7)}`
  }
  if (phone.length === 10) {
    return `${phone.slice(0, 3)}-***-${phone.slice(6)}`
  }
  return phone
}

// 날짜 포맷 함수
function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}.${month}.${day}`
}

// 시간 포맷 함수
function formatTime(dateString: string): string {
  const date = new Date(dateString)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

export function ExchangeStatusTracker({
  item,
  onResend,
  isResending = false,
}: ExchangeStatusTrackerProps) {
  const statusConfig = STATUS_CONFIG[item.status]
  const StatusIcon = statusConfig.icon

  const handleResend = () => {
    if (onResend && !isResending) {
      onResend(item)
    }
  }

  return (
    <div
      className={cn(
        'bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 overflow-hidden border-l-4',
        statusConfig.borderColor
      )}
    >
      <div className="p-4">
        <div className="flex gap-3">
          {/* 상품 이미지 */}
          <div className="relative w-16 h-16 flex-shrink-0 bg-[#0D0D1A] rounded-lg overflow-hidden">
            {item.goodsImgB ? (
              <Image
                src={item.goodsImgB}
                alt={item.goodsName}
                fill
                className="object-cover"
                sizes="64px"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <Gift className="size-6 text-[#9B9BAB]" />
              </div>
            )}
          </div>

          {/* 상품 정보 */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <div className="min-w-0">
                <p className="text-[10px] text-[#9B9BAB]">{item.goodsComName}</p>
                <h4 className="font-medium text-sm text-[#F5EFE6] truncate">
                  {item.goodsName}
                </h4>
              </div>
              <div
                className={cn(
                  'flex-shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium',
                  statusConfig.bgColor,
                  statusConfig.textColor
                )}
              >
                <StatusIcon className={cn('size-3', statusConfig.iconColor)} />
                {EXCHANGE_STATUS_LABELS[item.status]}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs mb-2">
              <span className="font-medium text-[#C5A572]">
                {item.pointCost.toLocaleString()}P
              </span>
              <span className="text-[#2D2D44]">|</span>
              <span className="text-[#9B9BAB]">{maskPhoneNumber(item.phoneNumber)}</span>
            </div>

            <div className="flex items-center justify-between text-[10px] text-[#9B9BAB]">
              <div className="flex items-center gap-1">
                <span>{formatDate(item.createdAt)}</span>
                {item.completedAt && (
                  <>
                    <span className="text-[#2D2D44]">-&gt;</span>
                    <span>{formatTime(item.completedAt)}</span>
                  </>
                )}
              </div>
              {item.giftishowTrNo && (
                <span className="text-[#9B9BAB]/60">#{item.giftishowTrNo}</span>
              )}
            </div>

            {/* 에러 메시지 */}
            {item.status === 'failed' && item.errorMessage && (
              <div className="mt-2 p-2 bg-red-500/10 rounded-md flex items-start gap-2 border border-red-500/20">
                <AlertCircle className="size-3 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] text-red-400">{item.errorMessage}</p>
              </div>
            )}

            {/* 재발송 버튼 */}
            {item.status === 'failed' && onResend && (
              <div className="mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleResend}
                  disabled={isResending}
                  className="text-xs text-red-400 border-red-500/30 hover:bg-red-500/10 hover:text-red-300"
                >
                  {isResending ? (
                    <>
                      <RefreshCw className="size-3 mr-1 animate-spin" />
                      재발송 중...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="size-3 mr-1" />
                      재발송 요청
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ExchangeStatusTracker
