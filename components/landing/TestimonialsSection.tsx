import { SectionContainer } from './common/SectionContainer'
import { Star } from 'lucide-react'
import { SectionHeader } from './common/SectionHeader'

import type { TestimonialsSectionProps } from '@/types/landing'
import type { TestimonialsContent } from '@/types/landing-sections'
import type { LandingStatsSettings } from '@/types/database'

interface TestimonialsSectionFullProps extends TestimonialsSectionProps {
  content?: TestimonialsContent
  landingStats: LandingStatsSettings
}

/**
 * 후기 섹션 - 1열 큰 카드
 * 사회적 증거(Social Proof) 제공
 * 실감나는 상세 후기로 구매 전환 유도
 *
 * 데이터는 DB(landing_sections.testimonials)에서 관리
 */
export function TestimonialsSection({
  testimonials,
  content,
  landingStats,
}: TestimonialsSectionFullProps) {
  const title = content?.title || '먼저 받아본 분들의 이야기'
  const subtitle = content?.subtitle || `평균 ${landingStats.average_rating}점 · ${landingStats.total_users.toLocaleString()}명`
  const items = content?.items || testimonials || []

  // 6개만 표시 (기존 많은 개수에서 축소)
  const displayItems = items.slice(0, 6)

  return (
    <SectionContainer background="primary" padding="lg">
      <SectionHeader
        title={title}
        subtitle={subtitle}
        align="center"
      />

      {/* 1열 큰 카드 */}
      <div className="flex flex-col gap-4">
        {displayItems.map((testimonial) => {
          const rating = testimonial.rating ?? 5
          return (
            <div
              key={testimonial.id}
              className="p-5 card-gold-premium"
            >
              {/* 상단: 별점 + 작성자 정보 */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`size-4 ${
                        i < rating
                          ? 'text-[#C5A572] fill-[#C5A572]'
                          : 'text-[#C5A572]/30'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-white/60">{testimonial.author}</span>
              </div>

              {/* 강조 문구 (한 줄 요약) */}
              <p className="text-base font-bold text-[#D4B896] break-keep mb-3 leading-relaxed">
                "{testimonial.highlight}"
              </p>

              {/* 상세 후기 (quote) */}
              {testimonial.quote && (
                <p className="text-sm text-white/70 break-keep leading-relaxed">
                  {testimonial.quote}
                </p>
              )}
            </div>
          )
        })}
      </div>

      {/* 하단 안내 */}
      <div className="mt-6 text-center">
        <p className="text-white/50 text-[10px] break-keep">
          * 실제 고객 후기 (익명 처리)
        </p>
      </div>
    </SectionContainer>
  )
}
