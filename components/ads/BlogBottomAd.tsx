'use client'

/**
 * 블로그 하단 광고 컴포넌트
 *
 * 블로그 글 끝부분에 표시되는 광고
 * - CTA 섹션 위 또는 아래에 배치
 * - 반응형 가로형 배너
 * - 글을 다 읽은 사용자에게 노출
 */

import { useEffect, useRef } from 'react'

// 환경변수에서 광고 설정 가져오기
const AD_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || ''
const AD_SLOT_BLOG_BOTTOM = process.env.NEXT_PUBLIC_ADSENSE_SLOT_BLOG_BOTTOM || ''

declare global {
  interface Window {
    adsbygoogle: unknown[]
  }
}

interface BlogBottomAdProps {
  className?: string
}

export function BlogBottomAd({ className = '' }: BlogBottomAdProps) {
  const adRef = useRef<HTMLModElement>(null)
  const adPushed = useRef(false)

  const hasAdConfig = AD_CLIENT && AD_SLOT_BLOG_BOTTOM

  // 애드센스 광고 push
  useEffect(() => {
    if (!hasAdConfig || adPushed.current) return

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
  }, [hasAdConfig])

  return (
    <div className={`px-4 py-4 ${className}`}>
      {/* 광고 컨테이너 */}
      <div className="bg-[#1A1A2E]/50 rounded-xl border border-[#C5A572]/10 overflow-hidden">
        {/* 광고 라벨 */}
        <div className="px-3 py-1.5 bg-[#0F0F1A]/80 border-b border-[#C5A572]/10">
          <span className="text-[10px] text-white/40">광고</span>
        </div>

        {/* 광고 영역 - 가로형 반응형 */}
        <div className="flex items-center justify-center py-3 px-2 min-h-[100px]">
          {hasAdConfig ? (
            // 실제 애드센스 광고 (가로형)
            <ins
              ref={adRef}
              className="adsbygoogle"
              style={{ display: 'block', width: '100%', height: '90px' }}
              data-ad-client={AD_CLIENT}
              data-ad-slot={AD_SLOT_BLOG_BOTTOM}
              data-ad-format="horizontal"
              data-full-width-responsive="true"
            />
          ) : (
            // 플레이스홀더
            <div className="w-full h-[90px] bg-gradient-to-r from-[#1A1A2E] via-[#0F0F1A] to-[#1A1A2E] rounded-lg border border-dashed border-white/10 flex items-center justify-center gap-3">
              <div className="size-10 rounded-full bg-gradient-to-br from-[#C5A572]/20 to-[#D4B896]/10 flex items-center justify-center">
                <span className="text-xl">🍀</span>
              </div>
              <div>
                <p className="text-xs text-white/40">럭키베리 추천</p>
                <p className="text-[10px] text-white/30">광고 영역</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
