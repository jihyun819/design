'use client'

/**
 * 인터스티셜 광고 팝업 컴포넌트
 *
 * 기프티콘 페이지 진입 시 로딩 시간 동안 광고 표시
 * - 3초 후 스킵 가능
 * - 로딩 완료 시 자동 닫기
 * - 세션당 1회만 표시
 * - 애드센스 336x280 광고 지원
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
} from '@/components/ui-base/dialog'

// 환경변수에서 광고 설정 가져오기
const AD_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || ''
const AD_SLOT_INTERSTITIAL = process.env.NEXT_PUBLIC_ADSENSE_SLOT_INTERSTITIAL || ''

declare global {
  interface Window {
    adsbygoogle: unknown[]
  }
}

interface InterstitialAdPopupProps {
  isOpen: boolean
  onClose: () => void
  isLoading: boolean
  loadingProgress: number // 0-100
}

// 광고 표시 최소 시간 (초)
const MIN_DISPLAY_TIME = 3
// 로딩 완료 후 자동 닫기 대기 시간 (ms)
const AUTO_CLOSE_DELAY = 500

export function InterstitialAdPopup({
  isOpen,
  onClose,
  isLoading,
  loadingProgress,
}: InterstitialAdPopupProps) {
  const [elapsedTime, setElapsedTime] = useState(0)
  const [canSkip, setCanSkip] = useState(false)
  const adRef = useRef<HTMLModElement>(null)
  const adPushed = useRef(false)

  const hasAdConfig = AD_CLIENT && AD_SLOT_INTERSTITIAL

  // 애드센스 광고 push (팝업 열릴 때 한 번만)
  useEffect(() => {
    if (!isOpen || !hasAdConfig || adPushed.current) return

    // 약간의 딜레이 후 push (DOM 렌더링 대기)
    const timer = setTimeout(() => {
      try {
        window.adsbygoogle = window.adsbygoogle || []
        window.adsbygoogle.push({})
        adPushed.current = true
      } catch (error) {
        console.error('AdSense push error:', error)
      }
    }, 100)

    return () => clearTimeout(timer)
  }, [isOpen, hasAdConfig])

  // 타이머: 3초 카운트
  useEffect(() => {
    if (!isOpen) {
      setElapsedTime(0)
      setCanSkip(false)
      return
    }

    const timer = setInterval(() => {
      setElapsedTime((prev) => {
        const newTime = prev + 0.1
        if (newTime >= MIN_DISPLAY_TIME) {
          setCanSkip(true)
        }
        return newTime
      })
    }, 100)

    return () => clearInterval(timer)
  }, [isOpen])

  // 로딩 완료 + 최소 시간 경과 시 자동 닫기
  useEffect(() => {
    if (!isOpen || isLoading || !canSkip) return

    const timer = setTimeout(() => {
      onClose()
    }, AUTO_CLOSE_DELAY)

    return () => clearTimeout(timer)
  }, [isOpen, isLoading, canSkip, onClose])

  const handleSkip = useCallback(() => {
    if (canSkip) {
      onClose()
    }
  }, [canSkip, onClose])

  // ESC 키로 닫기 (3초 후)
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && canSkip) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [canSkip, onClose])

  const remainingTime = Math.max(0, MIN_DISPLAY_TIME - elapsedTime)
  const displayProgress = isLoading ? Math.min(loadingProgress, 90) : 100

  return (
    <Dialog open={isOpen} onOpenChange={() => canSkip && onClose()}>
        <DialogContent
          className="w-[90vw] max-w-[500px] max-h-[80vh] md:max-h-[600px] p-0 border-0 overflow-hidden"
          style={{
            background: 'linear-gradient(to bottom, #1A1A2E, #0F0F1A)',
            border: '1px solid rgba(197, 165, 114, 0.2)',
          }}
          aria-labelledby="interstitial-ad-title"
        >
          {/* 헤더 */}
          <div className="flex items-center justify-between px-4 pt-4">
            <h2 id="interstitial-ad-title" className="sr-only">광고</h2>
            <span className="text-xs text-white/40">광고</span>
            <button
              onClick={handleSkip}
              disabled={!canSkip}
              className={`rounded-full p-2 transition-colors ring-offset-[#0F0F1A] focus:outline-none focus:ring-2 focus:ring-[#C5A572] focus:ring-offset-2 ${
                canSkip
                  ? 'bg-white/10 hover:bg-white/20 text-white/80 hover:text-white cursor-pointer'
                  : 'bg-white/5 text-white/30 cursor-not-allowed'
              }`}
              aria-label="광고 닫기"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* 광고 영역 */}
          <div className="w-full flex items-center justify-center py-8 px-4 min-h-[250px] md:min-h-[280px]">
            {hasAdConfig ? (
              // 실제 애드센스 광고
              <ins
                ref={adRef}
                className="adsbygoogle"
                style={{ display: 'inline-block', width: '336px', height: '280px' }}
                data-ad-client={AD_CLIENT}
                data-ad-slot={AD_SLOT_INTERSTITIAL}
              />
            ) : (
              // 플레이스홀더 (환경변수 미설정 시)
              <div className="w-[320px] h-[250px] md:w-[336px] md:h-[280px] bg-white/5 rounded-lg border border-dashed border-white/10 flex flex-col items-center justify-center">
                <div className="text-center">
                  <div className="size-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#C5A572]/20 to-[#D4B896]/20 flex items-center justify-center">
                    <span className="text-3xl">🍀</span>
                  </div>
                  <p className="text-sm text-white/60 mb-2">럭키베리 추천 상품</p>
                  <p className="text-xs text-white/40">광고 영역</p>
                </div>
              </div>
            )}
          </div>

          {/* 로딩 프로그레스바 */}
          <div className="px-6 pb-4">
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#C5A572] to-[#F4E4C1] transition-all duration-300 ease-out"
                style={{ width: `${displayProgress}%` }}
              />
            </div>
            <p className="text-center text-xs text-white/60 mt-2 font-medium">
              {isLoading
                ? '상품 목록 준비 중...'
                : '준비 완료!'
              }
            </p>
          </div>

          {/* 스킵 버튼 */}
          <div className="px-6 pb-6">
            <button
              onClick={handleSkip}
              disabled={!canSkip}
              className={`w-full px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                canSkip
                  ? 'bg-[#C5A572] hover:bg-[#D4B583] text-white border border-[#C5A572] shadow-lg shadow-[#C5A572]/20 hover:shadow-[#C5A572]/40 hover:scale-[1.02]'
                  : 'bg-white/5 text-white/30 cursor-not-allowed border border-white/10'
              }`}
            >
              {canSkip
                ? '상점 입장하기'
                : `${Math.ceil(remainingTime)}초 후 입장 가능`
              }
            </button>
          </div>
      </DialogContent>
    </Dialog>
  )
}