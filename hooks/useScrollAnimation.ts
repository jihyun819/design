'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

interface UseScrollAnimationOptions {
  /** 뷰포트에서 얼마나 보여야 트리거할지 (0-1) */
  threshold?: number
  /** 한 번만 애니메이션 실행할지 */
  triggerOnce?: boolean
  /** 루트 마진 (CSS 형식: "0px 0px -100px 0px") */
  rootMargin?: string
}

interface UseScrollAnimationReturn {
  ref: React.RefObject<HTMLDivElement | null>
  isInView: boolean
}

/**
 * 스크롤 애니메이션 훅
 * 요소가 뷰포트에 들어오면 isInView를 true로 변경
 *
 * @example
 * const { ref, isInView } = useScrollAnimation({ threshold: 0.2 })
 * return (
 *   <div ref={ref} className={`scroll-fade-up ${isInView ? 'in-view' : ''}`}>
 *     콘텐츠
 *   </div>
 * )
 */
export function useScrollAnimation(
  options: UseScrollAnimationOptions = {}
): UseScrollAnimationReturn {
  const { threshold = 0.1, triggerOnce = true, rootMargin = '0px 0px -50px 0px' } = options

  const ref = useRef<HTMLDivElement>(null)
  const [isInView, setIsInView] = useState(false)
  const hasTriggered = useRef(false)

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries

      if (entry.isIntersecting) {
        if (triggerOnce && hasTriggered.current) return
        hasTriggered.current = true
        setIsInView(true)
      } else if (!triggerOnce) {
        setIsInView(false)
      }
    },
    [triggerOnce]
  )

  useEffect(() => {
    const element = ref.current
    if (!element) return

    // Intersection Observer 미지원 브라우저 대응
    if (!('IntersectionObserver' in window)) {
      setIsInView(true)
      return
    }

    const observer = new IntersectionObserver(handleIntersect, {
      threshold,
      rootMargin,
    })

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [threshold, rootMargin, handleIntersect])

  return { ref, isInView }
}

/**
 * 여러 요소에 staggered 애니메이션 적용
 *
 * @example
 * const { refs, inViewStates } = useScrollAnimationGroup(5)
 * return items.map((item, i) => (
 *   <div ref={refs[i]} className={inViewStates[i] ? 'in-view' : ''} style={{ animationDelay: `${i * 0.1}s` }}>
 *     {item}
 *   </div>
 * ))
 */
export function useScrollAnimationGroup(count: number, options: UseScrollAnimationOptions = {}) {
  const { threshold = 0.1, triggerOnce = true, rootMargin = '0px 0px -50px 0px' } = options

  const refs = useRef<(HTMLDivElement | null)[]>(Array(count).fill(null))
  const [inViewStates, setInViewStates] = useState<boolean[]>(Array(count).fill(false))
  const hasTriggered = useRef<boolean[]>(Array(count).fill(false))

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setInViewStates(Array(count).fill(true))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = refs.current.findIndex((el) => el === entry.target)
          if (index === -1) return

          if (entry.isIntersecting) {
            if (triggerOnce && hasTriggered.current[index]) return
            hasTriggered.current[index] = true
            setInViewStates((prev) => {
              const next = [...prev]
              next[index] = true
              return next
            })
          } else if (!triggerOnce) {
            setInViewStates((prev) => {
              const next = [...prev]
              next[index] = false
              return next
            })
          }
        })
      },
      { threshold, rootMargin }
    )

    refs.current.forEach((el) => {
      if (el) observer.observe(el)
    })

    return () => {
      observer.disconnect()
    }
  }, [count, threshold, rootMargin, triggerOnce])

  const setRef = (index: number) => (el: HTMLDivElement | null) => {
    refs.current[index] = el
  }

  return { setRef, inViewStates }
}
