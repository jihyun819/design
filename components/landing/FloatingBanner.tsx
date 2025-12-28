'use client'

/**
 * FloatingBanner Component
 *
 * 하단에 고정되는 플로팅 배너
 * - 배너 전체 배경이 그라데이션으로 슬라이딩 (30초 주기)
 * - 긴급도에 따라 색상 강화 + 깜빡임
 * - 마감 임박 시 말풍선 경고
 * - 밀리초 단위 타이머
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import { TriangleAlert, ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui-base/button'
import { buildCheckoutUrl } from '@/lib/payment/url'

interface FeaturedProduct {
  id: string
  name: string
  price: number
  discount_price: number | null
  slug: string | null
}

interface FloatingBannerProps {
  product: FeaturedProduct
  timerDurationMinutes: number
  timerEndTime: string | null
  bannerText?: string | null
  remainingSlots?: number
}

interface TimeDisplay {
  hours: string
  minutes: string
  seconds: string
  centiseconds: string
}

// 프로그레스 바 주기 (30초)
const PROGRESS_BAR_DURATION = 30 * 1000

export function FloatingBanner({
  product,
  timerDurationMinutes,
  timerEndTime,
  bannerText,
  remainingSlots = 73,
}: FloatingBannerProps) {
  const [timeDisplay, setTimeDisplay] = useState<TimeDisplay>({
    hours: '00',
    minutes: '00',
    seconds: '00',
    centiseconds: '00',
  })
  const [isExpired, setIsExpired] = useState(false)
  const [progressPercentage, setProgressPercentage] = useState(100)
  const endTimeRef = useRef<number>(0)
  const totalDurationRef = useRef<number>(0)
  const progressStartRef = useRef<number>(Date.now())

  // 종료 시간 계산 및 설정
  useEffect(() => {
    let endTime: number
    const totalDuration = timerDurationMinutes * 60 * 1000

    if (timerEndTime) {
      endTime = new Date(timerEndTime).getTime()
    } else {
      const userTimerKey = 'luckyberry_timer_start'
      try {
        let startTime = localStorage.getItem(userTimerKey)
        const now = Date.now()

        if (!startTime || (parseInt(startTime, 10) + totalDuration) <= now) {
          startTime = now.toString()
          localStorage.setItem(userTimerKey, startTime)
        }

        endTime = parseInt(startTime, 10) + totalDuration
      } catch {
        endTime = Date.now() + totalDuration
      }
    }

    endTimeRef.current = endTime
    totalDurationRef.current = totalDuration
    progressStartRef.current = Date.now()
    setIsExpired(false)
  }, [timerDurationMinutes, timerEndTime])

  // 타이머 업데이트 함수 (100ms 주기로 호출됨)
  const updateTimer = useCallback(() => {
    const now = Date.now()
    let diff = endTimeRef.current - now

    // 타이머 만료 시 자동 리셋
    if (diff <= 0) {
      const newStartTime = Date.now()
      try {
        localStorage.setItem('luckyberry_timer_start', newStartTime.toString())
      } catch {
        // ignore
      }
      endTimeRef.current = newStartTime + totalDurationRef.current
      diff = totalDurationRef.current
      setIsExpired(false)
    }

    // 시간 계산
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)
    const centiseconds = Math.floor((diff % 1000) / 10)

    setTimeDisplay({
      hours: hours.toString().padStart(2, '0'),
      minutes: minutes.toString().padStart(2, '0'),
      seconds: seconds.toString().padStart(2, '0'),
      centiseconds: centiseconds.toString().padStart(2, '0'),
    })

    // 프로그레스 계산 (30초 주기, 부드러운 연속 계산)
    const progressElapsed = now - progressStartRef.current
    const cyclePosition = progressElapsed % PROGRESS_BAR_DURATION
    const progress = Math.max(0, Math.min(100, ((PROGRESS_BAR_DURATION - cyclePosition) / PROGRESS_BAR_DURATION) * 100))
    setProgressPercentage(progress)
  }, [])

  // 타이머 시작 (100ms 주기 - setInterval 사용)
  useEffect(() => {
    // 초기 업데이트
    updateTimer()

    // 100ms 주기로 타이머 업데이트 (requestAnimationFrame 대신 setInterval 사용)
    // 성능 최적화: 60fps(~16ms) 대신 10fps(100ms)로 CPU 부하 감소
    const intervalId = setInterval(updateTimer, 100)

    return () => {
      clearInterval(intervalId)
    }
  }, [updateTimer])

  // 가격 포맷
  const formatPrice = (price: number) => price.toLocaleString('ko-KR')

  // 할인율 계산
  const discountPercentage = product.discount_price
    ? Math.round((1 - product.discount_price / product.price) * 100)
    : 0

  const displayPrice = product.discount_price || product.price
  const purchaseUrl = buildCheckoutUrl({
    productId: product.id,
    amount: displayPrice,
    orderName: product.name,
  })
  // Flow D 카피: 용신 개념으로 호기심 유발
  const displayText = bannerText || '2026년, 당신의 용신이 뭔지 아세요?'

  // 긴급도 레벨
  const isUrgent = progressPercentage <= 30
  const isCritical = progressPercentage <= 15

  // 배경 그라데이션 위치 계산 (0% = 왼쪽 끝, 100% = 오른쪽 끝으로 이동)
  // progressPercentage가 100→0으로 줄어들면, 배경이 오른쪽→왼쪽으로 슬라이딩
  const backgroundPosition = 100 - progressPercentage // 0~100%

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center">
      <div className="w-full max-w-md relative">
        {/* 마감 임박 말풍선 (15% 이하일 때) */}
        {isCritical && (
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 z-10" role="alert" aria-live="assertive">
            <div className="relative">
              <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-5 py-3 rounded-xl shadow-2xl shadow-red-600/60 flex items-center gap-3 animate-pulse">
                <TriangleAlert className="size-6" aria-hidden="true" />
                <span className="font-black text-lg whitespace-nowrap drop-shadow-lg">
                  <span aria-hidden="true">🔥 </span>마감 임박! 지금 바로 구매하세요!
                </span>
                <TriangleAlert className="size-6" aria-hidden="true" />
              </div>
              {/* 말풍선 꼬리 */}
              <div className="absolute left-1/2 -translate-x-1/2 -bottom-3 size-0 border-l-[12px] border-r-[12px] border-t-[12px] border-transparent border-t-red-600" aria-hidden="true" />
            </div>
          </div>
        )}

        {/* 메인 배너 - 배경 전체가 슬라이딩 그라데이션 */}
        <div
          className={`relative overflow-hidden shadow-2xl ${
            isCritical ? 'shadow-red-500/50' : isUrgent ? 'shadow-orange-500/40' : 'shadow-[#C5A572]/30'
          } ${isCritical ? 'animate-pulse' : ''}`}
        >
          {/* 슬라이딩 배경 그라데이션 */}
          <div
            className="absolute inset-0 transition-none"
            style={{
              background: isCritical
                ? `linear-gradient(to left,
                    #7f1d1d 0%,
                    #dc2626 ${backgroundPosition}%,
                    #1a1a2e ${backgroundPosition}%,
                    #1a1a2e 100%)`
                : isUrgent
                ? `linear-gradient(to left,
                    #7c2d12 0%,
                    #ea580c ${backgroundPosition}%,
                    #1a1a2e ${backgroundPosition}%,
                    #1a1a2e 100%)`
                : `linear-gradient(to left,
                    #C5A572 0%,
                    #8B7355 ${backgroundPosition}%,
                    #1a1a2e ${backgroundPosition}%,
                    #1a1a2e 100%)`,
            }}
          />

          {/* 상단 테두리 효과 */}
          <div className={`absolute top-0 left-0 right-0 h-[2px] ${
            isCritical
              ? 'bg-gradient-to-r from-red-500 via-orange-500 to-red-500'
              : isUrgent
              ? 'bg-gradient-to-r from-orange-500 via-yellow-500 to-orange-500'
              : 'bg-gradient-to-r from-transparent via-[#C5A572] to-transparent'
          }`} />

          {/* 콘텐츠 - 컴팩트 레이아웃 */}
          <div className="relative z-10 px-4 py-2.5">
            <div className="flex items-center justify-between gap-3">
              {/* 왼쪽: 타이머 + 메시지 */}
              <div className="flex flex-col gap-1">
                {/* 타이머 - 크게 */}
                {!isExpired && (
                  <div className={`font-mono text-2xl font-black tracking-tighter ${
                    isCritical
                      ? 'text-yellow-300 drop-shadow-[0_0_20px_rgba(250,204,21,0.9)] animate-pulse'
                      : 'text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]'
                  }`}>
                    <span className="text-red-500">{timeDisplay.hours}</span>
                    <span className="text-red-400/70">:</span>
                    <span className="text-red-500">{timeDisplay.minutes}</span>
                    <span className="text-red-400/70">:</span>
                    <span className="text-red-500">{timeDisplay.seconds}</span>
                    <span className="text-orange-400/70">:</span>
                    <span className="text-xl text-orange-400">
                      {timeDisplay.centiseconds}
                    </span>
                  </div>
                )}

                {/* 메시지 문구 */}
                <span className={`text-xs font-medium ${
                  isCritical ? 'text-yellow-200' : 'text-white/80'
                }`}>
                  {displayText}
                </span>
              </div>

              {/* 오른쪽: 말풍선 + CTA 버튼 */}
              <div className="flex flex-col items-end gap-1">
                {/* 잔여 수량 말풍선 */}
                <div className="relative">
                  <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isCritical
                      ? 'bg-yellow-400 text-black'
                      : 'bg-red-500 text-white'
                  }`}>
                    🔥 {remainingSlots}자리 남음
                  </div>
                  {/* 말풍선 꼬리 */}
                  <div className={`absolute -bottom-1 right-4 size-0 border-l-[4px] border-r-[4px] border-t-[4px] border-transparent ${
                    isCritical ? 'border-t-yellow-400' : 'border-t-red-500'
                  }`} aria-hidden="true" />
                </div>

                {/* CTA 버튼 */}
                <Link href={purchaseUrl} className="flex-shrink-0">
                  <Button
                    size="sm"
                    className={`font-black text-sm px-4 py-2 gap-1 shadow-xl hover:shadow-[0_0_30px_rgba(197,165,114,0.6)] hover:scale-105 transition-all duration-200 whitespace-nowrap ${
                      isCritical
                        ? 'bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 hover:from-yellow-300 hover:via-orange-400 hover:to-red-400 text-black shadow-[0_0_25px_rgba(251,191,36,0.6)]'
                        : 'bg-gradient-to-r from-[#C5A572] via-[#D4B896] to-[#C5A572] hover:from-[#D4B896] hover:via-[#E5C9A7] hover:to-[#D4B896] text-[#1A1A2E] shadow-[0_0_20px_rgba(197,165,114,0.4)]'
                    }`}
                  >
                    🔮 지금 확인
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
