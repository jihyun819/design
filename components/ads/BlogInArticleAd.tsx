'use client'

/**
 * 블로그 본문 내 광고 컴포넌트
 *
 * 블로그 글 중간에 삽입되는 네이티브 광고
 * - 반응형 크기 (최대 336x280)
 * - 본문과 자연스럽게 어울리는 디자인
 * - 글 내용에 방해되지 않도록 여백 처리
 */

import { useEffect, useRef } from 'react'

// 환경변수에서 광고 설정 가져오기
const AD_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || ''
const AD_SLOT_IN_ARTICLE = process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE || ''

declare global {
  interface Window {
    adsbygoogle: unknown[]
  }
}

interface BlogInArticleAdProps {
  className?: string
}

export function BlogInArticleAd({ className = '' }: BlogInArticleAdProps) {
  const adRef = useRef<HTMLModElement>(null)
  const adPushed = useRef(false)

  const hasAdConfig = AD_CLIENT && AD_SLOT_IN_ARTICLE

  // 애드센스 광고 push
  useEffect(() => {
    if (!hasAdConfig || adPushed.current) return

    // DOM 렌더링 대기 후 push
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
    <div className={`my-6 ${className}`}>
      {/* 광고 컨테이너 */}
      <div className="bg-[#1A1A2E]/50 rounded-xl border border-[#C5A572]/10 overflow-hidden">
        {/* 광고 라벨 */}
        <div className="px-3 py-1.5 bg-[#0F0F1A]/80 border-b border-[#C5A572]/10">
          <span className="text-[10px] text-white/40">광고</span>
        </div>

        {/* 광고 영역 - 반응형 */}
        <div className="flex items-center justify-center py-4 px-2 min-h-[250px]">
          {hasAdConfig ? (
            // 실제 애드센스 광고
            <ins
              ref={adRef}
              className="adsbygoogle"
              style={{ display: 'block', width: '100%', maxWidth: '336px', height: '280px' }}
              data-ad-client={AD_CLIENT}
              data-ad-slot={AD_SLOT_IN_ARTICLE}
              data-ad-format="rectangle"
              data-full-width-responsive="false"
            />
          ) : (
            // 플레이스홀더 (환경변수 미설정 시)
            <div className="w-full max-w-[336px] h-[250px] bg-gradient-to-b from-[#1A1A2E] to-[#0F0F1A] rounded-lg border border-dashed border-white/10 flex flex-col items-center justify-center">
              <div className="size-12 mb-3 rounded-full bg-gradient-to-br from-[#C5A572]/20 to-[#D4B896]/10 flex items-center justify-center">
                <span className="text-2xl">🍀</span>
              </div>
              <p className="text-xs text-white/40 text-center">럭키베리 추천</p>
              <p className="text-[10px] text-white/30 text-center mt-1">광고 영역</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
