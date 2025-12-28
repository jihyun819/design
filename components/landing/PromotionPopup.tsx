/**
 * PromotionPopup Component
 *
 * 랜딩 페이지에 표시되는 프로모션 팝업 모달
 * - localStorage를 사용해 "오늘 하루 안보기" 기능 구현
 * - 여러 팝업이 있을 경우 순서대로 표시
 */

'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import Image from 'next/image'

import { Button } from '@/components/ui-base/button'

interface PopupData {
  id: string
  image_url: string
  link_url: string | null
  link_target: string
  show_today_close: boolean
  display_order: number
}

interface PromotionPopupProps {
  popups: PopupData[]
}

const STORAGE_KEY = 'luckyberry_popup_hidden_until'

export function PromotionPopup({ popups }: PromotionPopupProps) {
  const [currentPopupIndex, setCurrentPopupIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const [visiblePopups, setVisiblePopups] = useState<PopupData[]>([])

  useEffect(() => {
    // SSR 환경에서는 localStorage 접근 불가
    if (typeof window === 'undefined') return

    try {
      // localStorage에서 숨김 정보 확인
      const hiddenUntilStr = localStorage.getItem(STORAGE_KEY)
      const hiddenPopupIds: Record<string, number> = hiddenUntilStr
        ? JSON.parse(hiddenUntilStr)
        : {}

      const now = Date.now()

      // 숨김 처리되지 않은 팝업만 필터링
      const filtered = popups.filter((popup) => {
        const hiddenUntil = hiddenPopupIds[popup.id]
        return !hiddenUntil || hiddenUntil < now
      })

      setVisiblePopups(filtered)

      // 표시할 팝업이 있으면 약간의 딜레이 후 표시
      if (filtered.length > 0) {
        const timer = setTimeout(() => {
          setIsVisible(true)
        }, 500)
        return () => clearTimeout(timer)
      }
    } catch (error) {
      // localStorage 접근 실패 시 모든 팝업 표시
      console.warn('Failed to access localStorage:', error)
      setVisiblePopups(popups)
      if (popups.length > 0) {
        const timer = setTimeout(() => {
          setIsVisible(true)
        }, 500)
        return () => clearTimeout(timer)
      }
    }
  }, [popups])

  const currentPopup = visiblePopups[currentPopupIndex]

  if (!currentPopup || !isVisible) {
    return null
  }

  // 팝업 닫기
  const handleClose = () => {
    if (currentPopupIndex < visiblePopups.length - 1) {
      // 다음 팝업으로 이동
      setCurrentPopupIndex((prev) => prev + 1)
    } else {
      // 모든 팝업 닫기
      setIsVisible(false)
    }
  }

  // 오늘 하루 안보기
  const handleHideToday = () => {
    try {
      const hiddenUntilStr = localStorage.getItem(STORAGE_KEY)
      const hiddenPopupIds: Record<string, number> = hiddenUntilStr
        ? JSON.parse(hiddenUntilStr)
        : {}

      // 자정까지의 시간 계산
      const now = new Date()
      const midnight = new Date(now)
      midnight.setHours(23, 59, 59, 999)

      hiddenPopupIds[currentPopup.id] = midnight.getTime()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(hiddenPopupIds))
    } catch (error) {
      console.warn('Failed to save to localStorage:', error)
    }

    handleClose()
  }

  // 이미지 클릭 (링크 이동)
  const handleImageClick = () => {
    if (currentPopup.link_url) {
      window.open(currentPopup.link_url, currentPopup.link_target || '_self')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promotion-popup-title"
    >
      <div className="relative w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
        {/* 닫기 버튼 */}
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 z-10 p-2 bg-black/50 hover:bg-black/70 rounded-full transition-colors"
          aria-label="팝업 닫기"
        >
          <X className="size-5 text-white" aria-hidden="true" />
        </button>
        {/* 스크린 리더용 제목 */}
        <h2 id="promotion-popup-title" className="sr-only">프로모션 팝업</h2>

        {/* 팝업 이미지 */}
        <div
          className={`relative aspect-[3/4] ${currentPopup.link_url ? 'cursor-pointer' : ''}`}
          onClick={handleImageClick}
        >
          <Image
            src={currentPopup.image_url}
            alt="프로모션"
            fill
            className="object-cover"
            loading="lazy"
            sizes="(max-width: 768px) 100vw, 500px"
          />
        </div>

        {/* 하단 버튼 영역 */}
        <div className="flex border-t border-slate-200">
          {currentPopup.show_today_close && (
            <button
              onClick={handleHideToday}
              className="flex-1 py-3 text-sm text-slate-500 hover:bg-slate-50 transition-colors border-r border-slate-200"
            >
              오늘 하루 안보기
            </button>
          )}
          <button
            onClick={handleClose}
            className="flex-1 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            닫기
          </button>
        </div>

        {/* 여러 팝업 표시 인디케이터 */}
        {visiblePopups.length > 1 && (
          <div className="absolute bottom-16 left-0 right-0 flex justify-center gap-1.5 pb-2" role="tablist" aria-label="팝업 페이지">
            {visiblePopups.map((_, index) => (
              <span
                key={index}
                role="tab"
                aria-selected={index === currentPopupIndex}
                aria-label={`팝업 ${index + 1}/${visiblePopups.length}`}
                className={`size-2 rounded-full transition-colors ${
                  index === currentPopupIndex
                    ? 'bg-white'
                    : 'bg-white/40'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
