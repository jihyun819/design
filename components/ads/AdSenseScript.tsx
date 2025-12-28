'use client'

/**
 * 애드센스 스크립트 로더
 *
 * 전역에서 한 번만 로드되도록 관리
 * - 각 광고 컴포넌트에서 개별 로드하지 않고 이 컴포넌트 사용
 * - 자동 광고는 비활성화하고 수동 광고만 사용
 */

import Script from 'next/script'

const AD_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || ''

export function AdSenseScript() {
  if (!AD_CLIENT) return null

  return (
    <Script
      id="adsense-script"
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`}
      crossOrigin="anonymous"
      strategy="lazyOnload"
    />
  )
}
