'use client'

import { useState, useEffect, useRef } from 'react'

interface UseCountUpOptions {
  /** 시작 값 */
  start?: number
  /** 끝 값 */
  end: number
  /** 애니메이션 지속 시간 (ms) */
  duration?: number
  /** 소수점 자릿수 */
  decimals?: number
  /** 천 단위 구분자 */
  separator?: string
  /** 접두사 (예: "₩") */
  prefix?: string
  /** 접미사 (예: "명", "%") */
  suffix?: string
  /** 이징 함수 */
  easing?: (t: number) => number
  /** 애니메이션 시작 조건 */
  startOnMount?: boolean
}

interface UseCountUpReturn {
  /** 현재 표시할 값 (포맷팅됨) */
  formattedValue: string
  /** 현재 숫자 값 */
  value: number
  /** 애니메이션 시작 함수 */
  start: () => void
  /** 애니메이션 리셋 */
  reset: () => void
  /** 애니메이션 진행 중 여부 */
  isAnimating: boolean
}

// 기본 이징 함수 (ease-out-expo)
const easeOutExpo = (t: number): number => {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
}

/**
 * 숫자 카운트업 애니메이션 훅
 *
 * @example
 * const { formattedValue, start } = useCountUp({ end: 4847, suffix: '명' })
 * // isInView가 true일 때 start() 호출
 * return <span>{formattedValue}</span> // "4,847명"
 */
export function useCountUp(options: UseCountUpOptions): UseCountUpReturn {
  const {
    start: startValue = 0,
    end,
    duration = 2000,
    decimals = 0,
    separator = ',',
    prefix = '',
    suffix = '',
    easing = easeOutExpo,
    startOnMount = false,
  } = options

  const [value, setValue] = useState(startValue)
  const [isAnimating, setIsAnimating] = useState(false)
  const rafRef = useRef<number | null>(null)
  const startTimeRef = useRef<number | null>(null)

  // 숫자 포맷팅
  const formatNumber = (num: number): string => {
    const fixed = num.toFixed(decimals)
    const parts = fixed.split('.')
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator)
    return `${prefix}${parts.join('.')}${suffix}`
  }

  const animate = (timestamp: number) => {
    if (!startTimeRef.current) {
      startTimeRef.current = timestamp
    }

    const elapsed = timestamp - startTimeRef.current
    const progress = Math.min(elapsed / duration, 1)
    const easedProgress = easing(progress)
    const currentValue = startValue + (end - startValue) * easedProgress

    setValue(currentValue)

    if (progress < 1) {
      rafRef.current = requestAnimationFrame(animate)
    } else {
      setValue(end)
      setIsAnimating(false)
    }
  }

  const startAnimation = () => {
    if (isAnimating) return

    setIsAnimating(true)
    startTimeRef.current = null
    setValue(startValue)
    rafRef.current = requestAnimationFrame(animate)
  }

  const reset = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
    }
    setValue(startValue)
    setIsAnimating(false)
    startTimeRef.current = null
  }

  useEffect(() => {
    if (startOnMount) {
      startAnimation()
    }

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    formattedValue: formatNumber(value),
    value,
    start: startAnimation,
    reset,
    isAnimating,
  }
}

/**
 * 스크롤 연동 카운트업 훅
 * useScrollAnimation과 함께 사용
 *
 * @example
 * const { ref, isInView } = useScrollAnimation()
 * const { formattedValue } = useCountUpOnView({ end: 15, suffix: '년', isInView })
 */
export function useCountUpOnView(
  options: UseCountUpOptions & { isInView: boolean }
): UseCountUpReturn {
  const { isInView, ...countUpOptions } = options
  const countUp = useCountUp({ ...countUpOptions, startOnMount: false })
  const hasStarted = useRef(false)

  useEffect(() => {
    if (isInView && !hasStarted.current) {
      hasStarted.current = true
      countUp.start()
    }
  }, [isInView, countUp])

  return countUp
}
