'use client'

import { useBlogMetrics } from '@/hooks/useBlogMetrics'
import Link from 'next/link'
import { Star, ArrowRight } from 'lucide-react'

interface BlogMetricsTrackerProps {
  postId: string
  children?: React.ReactNode
}

/**
 * 블로그 성과 지표 추적 컴포넌트
 * Server Component 내에서 클라이언트 훅을 사용하기 위한 래퍼
 */
export function BlogMetricsTracker({ postId, children }: BlogMetricsTrackerProps) {
  // 성과 지표 추적 훅 사용
  useBlogMetrics({
    postId,
    debug: process.env.NODE_ENV === 'development',
  })

  // 렌더링 없이 추적만 수행
  return <>{children}</>
}

interface BlogCTAButtonProps {
  postId: string
  href?: string
  ctaType?: string
  className?: string
  children: React.ReactNode
}

/**
 * CTA 클릭 추적이 포함된 버튼
 */
export function BlogCTAButton({
  postId,
  href = '/',
  ctaType = 'main_cta',
  className = '',
  children,
}: BlogCTAButtonProps) {
  const { trackCTAClick } = useBlogMetrics({ postId })

  const handleClick = () => {
    trackCTAClick(ctaType)
  }

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={className}
    >
      {children}
    </Link>
  )
}

interface BlogCTASectionProps {
  postId: string
}

/**
 * 블로그 CTA 섹션 (추적 포함)
 */
export function BlogCTASection({ postId }: BlogCTASectionProps) {
  const { trackCTAClick } = useBlogMetrics({ postId })

  return (
    <section className="relative py-10 mt-4 border-t border-[#C5A572]/20">
      <div className="absolute inset-0 bg-gradient-to-r from-[#C5A572]/5 via-[#C5A572]/10 to-[#C5A572]/5" />
      <div className="px-4 text-center relative z-10">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Star className="size-5 text-[#C5A572] fill-[#C5A572]" />
          <Star className="size-5 text-[#C5A572] fill-[#C5A572]" />
          <Star className="size-5 text-[#C5A572] fill-[#C5A572]" />
        </div>
        <h2 className="text-xl font-bold text-[#F5EFE6] mb-3 font-serif-heading">
          나만의 사주 운세를 확인해보세요
        </h2>
        <p className="text-base text-[#9B9BAB] mb-6">
          AI 기반 정밀 사주 분석으로 당신의 운세를 알아보세요
        </p>
        <Link
          href="/"
          onClick={() => trackCTAClick('main_cta')}
          className="inline-flex items-center gap-2 btn-gold px-6 py-3 rounded-xl font-bold text-base"
        >
          운세 보러 가기
          <ArrowRight className="size-5" />
        </Link>
      </div>
    </section>
  )
}
