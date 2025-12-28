'use client'

import { useEffect, useRef, useCallback } from 'react'
import type { BlogMetricsEvent } from '@/types/blog'

interface UseBlogMetricsOptions {
  /** 블로그 포스트 ID */
  postId: string
  /** 디버그 모드 */
  debug?: boolean
  /** 스크롤 깊이 체크포인트 (기본: [25, 50, 75, 90, 100]) */
  scrollCheckpoints?: number[]
}

interface UseBlogMetricsReturn {
  /** CTA 클릭 추적 함수 */
  trackCTAClick: (ctaType?: string) => void
}

// 이벤트 배치 전송을 위한 큐
let eventQueue: BlogMetricsEvent[] = []
let flushTimeout: NodeJS.Timeout | null = null

const FLUSH_INTERVAL = 5000 // 5초마다 배치 전송
const FLUSH_ON_EXIT = true  // 페이지 이탈 시 전송

/**
 * 이벤트 큐에 추가
 */
function queueEvent(event: BlogMetricsEvent) {
  eventQueue.push(event)

  // 타이머가 없으면 설정
  if (!flushTimeout) {
    flushTimeout = setTimeout(flushEvents, FLUSH_INTERVAL)
  }
}

/**
 * 이벤트 배치 전송
 */
async function flushEvents() {
  if (eventQueue.length === 0) return

  const events = [...eventQueue]
  eventQueue = []

  if (flushTimeout) {
    clearTimeout(flushTimeout)
    flushTimeout = null
  }

  try {
    // sendBeacon은 페이지 이탈 시에도 전송 보장
    const blob = new Blob([JSON.stringify({ events })], { type: 'application/json' })

    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/blog/metrics', blob)
    } else {
      // fallback: fetch (페이지 이탈 시 전송 보장 안됨)
      await fetch('/api/blog/metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events }),
        keepalive: true,
      })
    }
  } catch (error) {
    // 실패 시 큐에 다시 추가 (최대 재시도 1회)
    console.error('[BlogMetrics] Failed to send events:', error)
  }
}

/**
 * 블로그 성과 지표 추적 훅
 *
 * @example
 * ```tsx
 * function BlogPostPage({ post }) {
 *   const { trackCTAClick } = useBlogMetrics({ postId: post.id })
 *
 *   return (
 *     <article>
 *       <h1>{post.title}</h1>
 *       <div>{post.content}</div>
 *       <button onClick={() => trackCTAClick('purchase')}>
 *         운세 보러가기
 *       </button>
 *     </article>
 *   )
 * }
 * ```
 */
export function useBlogMetrics(options: UseBlogMetricsOptions): UseBlogMetricsReturn {
  const { postId, debug = false, scrollCheckpoints = [25, 50, 75, 90, 100] } = options

  // 추적 상태
  const startTime = useRef<number>(Date.now())
  const maxScrollDepth = useRef<number>(0)
  const reachedCheckpoints = useRef<Set<number>>(new Set())
  const hasTrackedView = useRef<boolean>(false)
  const hasTrackedExit = useRef<boolean>(false)
  const isPageVisible = useRef<boolean>(true)
  const visibleTime = useRef<number>(0)
  const lastVisibleStart = useRef<number>(Date.now())

  const log = useCallback((message: string, data?: unknown) => {
    if (debug) {
      console.log(`[BlogMetrics] ${message}`, data ?? '')
    }
  }, [debug])

  // 페이지 뷰 추적
  useEffect(() => {
    if (hasTrackedView.current) return
    hasTrackedView.current = true

    log('View tracked', { postId })
    queueEvent({
      post_id: postId,
      event_type: 'view',
      payload: {},
    })
  }, [postId, log])

  // 스크롤 깊이 추적
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const scrollPercent = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0

      // 최대 스크롤 깊이 업데이트
      if (scrollPercent > maxScrollDepth.current) {
        maxScrollDepth.current = scrollPercent

        // 체크포인트 도달 확인
        for (const checkpoint of scrollCheckpoints) {
          if (scrollPercent >= checkpoint && !reachedCheckpoints.current.has(checkpoint)) {
            reachedCheckpoints.current.add(checkpoint)
            log(`Scroll checkpoint reached: ${checkpoint}%`)

            queueEvent({
              post_id: postId,
              event_type: 'scroll',
              payload: { scroll_depth: checkpoint },
            })
          }
        }
      }
    }

    // throttle: 100ms
    let ticking = false
    const throttledScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll()
          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener('scroll', throttledScroll, { passive: true })
    return () => window.removeEventListener('scroll', throttledScroll)
  }, [postId, scrollCheckpoints, log])

  // 체류 시간 & 가시성 추적
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // 페이지가 숨겨짐 - 현재까지 시간 누적
        if (isPageVisible.current) {
          visibleTime.current += Date.now() - lastVisibleStart.current
          isPageVisible.current = false
          log('Page hidden', { visibleTime: visibleTime.current })
        }
      } else {
        // 페이지가 다시 보임
        lastVisibleStart.current = Date.now()
        isPageVisible.current = true
        log('Page visible')
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [log])

  // 페이지 이탈 추적
  useEffect(() => {
    const handleExit = () => {
      if (hasTrackedExit.current) return
      hasTrackedExit.current = true

      // 최종 체류 시간 계산
      let totalTime = visibleTime.current
      if (isPageVisible.current) {
        totalTime += Date.now() - lastVisibleStart.current
      }
      const timeOnPage = Math.round(totalTime / 1000) // 초 단위

      // 이탈 여부 판단 (세션 내 다른 페이지 방문 여부)
      // sessionStorage에 방문 기록이 없으면 bounce
      const visitedPages = sessionStorage.getItem('visited_pages')
      const isBounce = !visitedPages || JSON.parse(visitedPages).length <= 1

      log('Exit tracked', {
        timeOnPage,
        maxScrollDepth: maxScrollDepth.current,
        isBounce
      })

      queueEvent({
        post_id: postId,
        event_type: 'exit',
        payload: {
          time_on_page: timeOnPage,
          scroll_depth: maxScrollDepth.current,
          is_bounce: isBounce,
        },
      })

      // 즉시 전송 (페이지 이탈이므로)
      if (FLUSH_ON_EXIT) {
        flushEvents()
      }
    }

    // 방문 페이지 기록 (bounce 판단용)
    const visitedPages = sessionStorage.getItem('visited_pages')
    const pages = visitedPages ? JSON.parse(visitedPages) : []
    if (!pages.includes(postId)) {
      pages.push(postId)
      sessionStorage.setItem('visited_pages', JSON.stringify(pages))
    }

    // beforeunload: 탭/창 닫기
    window.addEventListener('beforeunload', handleExit)

    // pagehide: 모바일에서 더 신뢰성 높음
    window.addEventListener('pagehide', handleExit)

    return () => {
      window.removeEventListener('beforeunload', handleExit)
      window.removeEventListener('pagehide', handleExit)
      // 컴포넌트 언마운트 시에도 exit 추적 (SPA 네비게이션)
      handleExit()
    }
  }, [postId, log])

  // CTA 클릭 추적 함수
  const trackCTAClick = useCallback((ctaType?: string) => {
    log('CTA clicked', { ctaType })

    queueEvent({
      post_id: postId,
      event_type: 'cta_click',
      payload: { cta_type: ctaType },
    })
  }, [postId, log])

  return { trackCTAClick }
}

// 페이지 언로드 시 남은 이벤트 전송
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', flushEvents)
  window.addEventListener('pagehide', flushEvents)
}
