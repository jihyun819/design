'use client'

/**
 * DiscountBadge Component
 *
 * 결제 페이지에서 할인 적용 상태를 표시하는 배지
 */

import { useState, useEffect } from 'react'
import { Tag, Clock } from 'lucide-react'

interface DiscountBadgeProps {
  discountAmount: number
  expiresAt: string
  className?: string
}

export function DiscountBadge({
  discountAmount,
  expiresAt,
  className = '',
}: DiscountBadgeProps) {
  const [remainingTime, setRemainingTime] = useState('')

  useEffect(() => {
    const updateTime = () => {
      const now = Date.now()
      const expires = new Date(expiresAt).getTime()
      const remaining = expires - now

      if (remaining <= 0) {
        setRemainingTime('만료됨')
        return
      }

      const hours = Math.floor(remaining / (1000 * 60 * 60))
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60))

      if (hours > 0) {
        setRemainingTime(`${hours}시간 ${minutes}분`)
      } else {
        setRemainingTime(`${minutes}분`)
      }
    }

    updateTime()
    const interval = setInterval(updateTime, 60000) // 1분마다 업데이트

    return () => clearInterval(interval)
  }, [expiresAt])

  return (
    <div
      className={`bg-gradient-to-r from-[#C5A572]/20 to-[#D4B483]/20 border border-[#C5A572]/40 rounded-lg p-3 ${className}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#C5A572]" />
          <span className="text-[#C5A572] font-semibold">
            친구 초대 할인 {discountAmount.toLocaleString()}원
          </span>
        </div>
        <div className="flex items-center gap-1 text-sm text-gray-400">
          <Clock className="w-3 h-3" />
          <span>{remainingTime}</span>
        </div>
      </div>
    </div>
  )
}
