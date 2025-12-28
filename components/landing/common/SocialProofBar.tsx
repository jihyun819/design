'use client'

import { useScrollAnimation } from '@/hooks/useScrollAnimation'
import { useCountUpOnView } from '@/hooks/useCountUp'

interface SocialProofBarProps {
  /** 확인한 사람 수 */
  totalCount?: number
  /** 만족도 (%) */
  satisfactionRate?: number
  /** 평균 별점 (5점 만점) */
  averageRating?: number
  /** 추가 CSS 클래스 */
  className?: string
}

/**
 * 소셜 프루프 바 컴포넌트
 *
 * 사용자 수, 만족도, 별점을 표시하여 신뢰감 제공
 * 스크롤 시 카운트업 애니메이션 적용
 */
export function SocialProofBar({
  totalCount = 2847,
  satisfactionRate = 97,
  averageRating = 4.8,
  className = '',
}: SocialProofBarProps) {
  const { ref, isInView } = useScrollAnimation({ threshold: 0.3 })

  const countUp = useCountUpOnView({
    end: totalCount,
    duration: 2000,
    separator: ',',
    suffix: '명',
    isInView,
  })

  const satisfactionCountUp = useCountUpOnView({
    end: satisfactionRate,
    duration: 1800,
    suffix: '%',
    isInView,
  })

  const ratingCountUp = useCountUpOnView({
    end: averageRating,
    duration: 1500,
    decimals: 1,
    isInView,
  })

  // 별 아이콘 렌더링
  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 >= 0.5
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)

    return (
      <div className="flex items-center gap-0.5">
        {/* 채워진 별 */}
        {Array.from({ length: fullStars }).map((_, i) => (
          <svg
            key={`full-${i}`}
            className="w-4 h-4 text-rose"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
        {/* 반 별 */}
        {hasHalfStar && (
          <svg
            className="w-4 h-4 text-rose"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <defs>
              <linearGradient id="halfStar">
                <stop offset="50%" stopColor="currentColor" />
                <stop offset="50%" stopColor="#4a4a4a" />
              </linearGradient>
            </defs>
            <path
              fill="url(#halfStar)"
              d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
            />
          </svg>
        )}
        {/* 빈 별 */}
        {Array.from({ length: emptyStars }).map((_, i) => (
          <svg
            key={`empty-${i}`}
            className="w-4 h-4 text-zinc-600"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    )
  }

  return (
    <div
      ref={ref}
      className={`
        w-full py-4 px-3
        bg-zinc-900/80 backdrop-blur-sm
        border-y border-zinc-800
        scroll-fade-up ${isInView ? 'in-view' : ''}
        ${className}
      `}
    >
      <div className="flex items-center justify-between gap-2 text-sm">
        {/* 확인한 사람 수 */}
        <div className="flex items-center gap-1.5">
          <svg
            className="w-4 h-4 text-rose"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <span className="text-zinc-400">
            <span className="text-white font-semibold count-up">
              {countUp.formattedValue}
            </span>
            {' '}확인
          </span>
        </div>

        {/* 구분선 */}
        <div className="w-px h-4 bg-zinc-700" />

        {/* 만족도 */}
        <div className="flex items-center gap-1.5">
          <svg
            className="w-4 h-4 text-rose"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span className="text-zinc-400">
            만족{' '}
            <span className="text-white font-semibold count-up">
              {satisfactionCountUp.formattedValue}
            </span>
          </span>
        </div>

        {/* 구분선 */}
        <div className="w-px h-4 bg-zinc-700" />

        {/* 별점 */}
        <div className="flex items-center gap-1.5">
          {renderStars(averageRating)}
          <span className="text-white font-semibold count-up">
            {ratingCountUp.formattedValue}
          </span>
        </div>
      </div>
    </div>
  )
}

export default SocialProofBar
