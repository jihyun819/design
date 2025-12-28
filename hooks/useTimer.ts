'use client'

import { useState, useEffect, useRef } from 'react'

export interface TimeLeft {
  hours: number
  minutes: number
  seconds: number
  isExpired: boolean
}

const TIMER_STORAGE_KEY = 'luckvery_timer_end'

export function useTimer(durationMinutes: number, serverEndTime?: string | null): TimeLeft {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  })

  // targetTime을 ref로 관리하여 계산이 한 번만 되도록 함
  const targetTimeRef = useRef<Date | null>(null)
  const isInitializedRef = useRef(false)

  useEffect(() => {
    // 이미 초기화되었으면 스킵 (Strict Mode 대응)
    if (isInitializedRef.current && targetTimeRef.current) {
      return
    }

    // targetTime 결정 로직
    const determineTargetTime = (): Date => {
      // 1. 서버에서 endTime이 제공되면 우선 사용
      if (serverEndTime) {
        const serverTarget = new Date(serverEndTime)
        // 서버 시간을 localStorage에도 저장 (동기화)
        if (typeof window !== 'undefined') {
          localStorage.setItem(TIMER_STORAGE_KEY, serverEndTime)
        }
        return serverTarget
      }

      // 2. localStorage에 저장된 endTime 확인
      if (typeof window !== 'undefined') {
        const storedEndTime = localStorage.getItem(TIMER_STORAGE_KEY)

        if (storedEndTime) {
          const storedTarget = new Date(storedEndTime)
          // 저장된 시간이 아직 유효한지 확인
          if (storedTarget.getTime() > Date.now()) {
            return storedTarget
          }
          // 만료됨 - localStorage 정리
          localStorage.removeItem(TIMER_STORAGE_KEY)
        }
      }

      // 3. 새로 생성하여 localStorage에 저장
      const newTarget = new Date(Date.now() + durationMinutes * 60 * 1000)
      if (typeof window !== 'undefined') {
        localStorage.setItem(TIMER_STORAGE_KEY, newTarget.toISOString())
      }
      return newTarget
    }

    targetTimeRef.current = determineTargetTime()
    isInitializedRef.current = true

    const calculateTimeLeft = (): TimeLeft => {
      if (!targetTimeRef.current) {
        return { hours: 0, minutes: 0, seconds: 0, isExpired: true }
      }

      const now = Date.now()
      const difference = targetTimeRef.current.getTime() - now

      if (difference <= 0) {
        // 만료 시 localStorage 정리
        if (typeof window !== 'undefined') {
          localStorage.removeItem(TIMER_STORAGE_KEY)
        }
        return { hours: 0, minutes: 0, seconds: 0, isExpired: true }
      }

      return {
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
        isExpired: false,
      }
    }

    // 초기 계산
    setTimeLeft(calculateTimeLeft())

    // 1초마다 업데이트
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft())
    }, 1000)

    return () => clearInterval(timer)
  }, [durationMinutes, serverEndTime])

  return timeLeft
}

// 타이머 리셋 함수 (관리자용 또는 테스트용)
export function resetTimer(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TIMER_STORAGE_KEY)
  }
}
