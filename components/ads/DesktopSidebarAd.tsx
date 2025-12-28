'use client'

/**
 * 데스크톱 사이드바 광고 컴포넌트
 *
 * 데스크톱에서 모바일 뷰 좌측 빈 공간에 광고 표시
 * - 1024px 이상에서만 표시
 * - 왼쪽에만 배치 (오른쪽은 햄버거 메뉴 영역)
 * - 스크롤 시 고정 (sticky)
 * - 애드센스 수동 광고 단위 지원
 * - admin 페이지에서는 표시하지 않음
 */

import { useEffect, useState, useRef } from 'react'
import { usePathname } from 'next/navigation'

// 환경변수에서 광고 설정 가져오기
const AD_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || ''
const AD_SLOT_SIDEBAR = process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || ''

declare global {
  interface Window {
    adsbygoogle: unknown[]
  }
}

export function DesktopSidebarAd() {
  const [isDesktop, setIsDesktop] = useState(false)
  const [mounted, setMounted] = useState(false)
  const adRef = useRef<HTMLModElement>(null)
  const adPushed = useRef(false)
  const pathname = usePathname()

  // admin 페이지에서는 광고 표시하지 않음
  const isAdminPage = pathname?.startsWith('/admin') || pathname?.startsWith('/ctrl-8k3x9z')

  useEffect(() => {
    setMounted(true)

    const checkDesktop = () => {
      // 모바일 뷰 max-w-md (448px) + 양쪽 여백을 고려
      // 최소 1024px 이상에서 광고 표시 (충분한 공간 확보)
      setIsDesktop(window.innerWidth >= 1024)
    }

    checkDesktop()
    window.addEventListener('resize', checkDesktop)
    return () => window.removeEventListener('resize', checkDesktop)
  }, [])

  // 애드센스 광고 push
  useEffect(() => {
    if (!mounted || !isDesktop || !AD_CLIENT || !AD_SLOT_SIDEBAR) return
    if (adPushed.current) return

    try {
      // adsbygoogle 배열 초기화
      window.adsbygoogle = window.adsbygoogle || []
      window.adsbygoogle.push({})
      adPushed.current = true
    } catch (error) {
      console.error('AdSense push error:', error)
    }
  }, [mounted, isDesktop])

  // SSR 방지 + admin 페이지 제외
  if (!mounted || !isDesktop || isAdminPage) {
    return null
  }

  const hasAdConfig = AD_CLIENT && AD_SLOT_SIDEBAR

  return (
    <div className="fixed left-0 top-0 h-full w-[calc((100vw-448px)/2-20px)] max-w-[300px] pointer-events-none z-30">
      {/* 광고 영역 - 상단 여백 + sticky */}
      <div className="sticky top-20 ml-auto mr-4 pointer-events-auto">
        {/* 광고 컨테이너 */}
        <div className="w-[160px] bg-[#1A1A2E]/50 backdrop-blur-sm rounded-lg border border-[#C5A572]/10 overflow-hidden">
          {/* 광고 라벨 */}
          <div className="px-2 py-1 bg-[#0F0F1A]/80 border-b border-[#C5A572]/10">
            <span className="text-[10px] text-white/40">광고</span>
          </div>

          {/* 광고 영역 - 160x600 (Wide Skyscraper) IAB 표준 */}
          <div className="w-[160px] h-[600px] flex items-center justify-center">
            {hasAdConfig ? (
              // 실제 애드센스 광고
              <ins
                ref={adRef}
                className="adsbygoogle"
                style={{ display: 'block', width: '160px', height: '600px' }}
                data-ad-client={AD_CLIENT}
                data-ad-slot={AD_SLOT_SIDEBAR}
                data-ad-format="vertical"
              />
            ) : (
              // 플레이스홀더 (환경변수 미설정 시)
              <div className="w-full h-full bg-gradient-to-b from-[#1A1A2E] to-[#0F0F1A] flex flex-col items-center justify-center p-4">
                <div className="size-12 mb-4 rounded-full bg-gradient-to-br from-[#C5A572]/20 to-[#D4B896]/10 flex items-center justify-center">
                  <span className="text-2xl">🍀</span>
                </div>
                <p className="text-xs text-white/40 text-center mb-2">
                  럭키베리
                </p>
                <p className="text-[10px] text-white/30 text-center">
                  광고 영역
                </p>
                <p className="text-[10px] text-white/20 text-center mt-1">
                  160x600
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
