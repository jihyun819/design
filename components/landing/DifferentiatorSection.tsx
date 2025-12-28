import { SectionContainer } from './common/SectionContainer'
import { Check } from 'lucide-react'
import { SectionHeader } from './common/SectionHeader'

import { DIFFERENTIATORS } from '@/types/landing'
import type { DifferentiatorSectionProps } from '@/types/landing'
import type { DifferentiatorsContent } from '@/types/landing-sections'

/**
 * 차별점 섹션 - 6가지 차별점
 * YongshinLimitSection 브릿지 후 "이게 가능하려면" 연결
 * CTA는 PricingSection에서만 표시 (CTA 과잉 방지)
 */
export function DifferentiatorSection({
  content
}: { content?: DifferentiatorsContent }) {
  // 브릿지에서 "이런 분석이 가능하려면"으로 연결 → 기술 필요성 설명
  const title = content?.title || '이런 분석이 가능하려면'
  const subtitle = content?.subtitle || '직접 만든 이유가 있습니다'
  const items = content?.items || DIFFERENTIATORS

  return (
    <SectionContainer background="gradient" padding="lg" maxWidth="xl">
      {/* 메인 헤더 */}
      <div className="text-center space-y-4 mb-12">
        <h2 className="px-4 text-headline text-white break-keep">
          {title}
        </h2>
        <p className="text-lg text-[#C5A572] font-medium">
          {subtitle}
        </p>
      </div>

      {/* 6가지 차별점 - 로즈골드 */}
      <div className="space-section">
        {items.map((diff, index) => (
          <div
            key={diff.id}
            className="max-w-3xl mx-auto"
          >
            {/* 차별점 번호 + 타이틀 */}
            <div className="mb-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-shrink-0 size-12 bg-gradient-to-br from-[#B76E79] to-[#D4A5A5] rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-[#0F0F1A]">
                    {diff.number}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-[#B76E79] mb-1 tracking-wide">
                    차별점 {diff.number}
                  </p>
                  <h3 className="text-title text-white break-keep">
                    {diff.title}
                  </h3>
                </div>
              </div>

              <h4 className="text-body text-[#D4A5A5] font-semibold break-keep">
                {diff.subtitle}
              </h4>
            </div>

            {/* 설명 */}
            <div className="p-6 bg-[#1A1A2E] border border-[#B76E79]/30 rounded-xl space-y-4">
              <p className="text-white/90 text-body break-keep">
                {diff.description}
              </p>

              {/* 포인트 리스트 */}
              {diff.points && diff.points.length > 0 && (
                <ul className="space-y-3 mt-4 text-body-sm break-keep">
                  {diff.points.map((point, pointIndex) => (
                    <li
                      key={pointIndex}
                      className="flex items-start gap-3 text-white/90"
                    >
                      <Check className="size-5 text-[#B76E79] flex-shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* 구분선 (마지막 항목 제외) */}
            {index < items.length - 1 && (
              <div className="mt-12 flex items-center justify-center">
                <div className="h-px w-full max-w-md bg-gradient-to-r from-transparent via-[#B76E79]/30 to-transparent" />
              </div>
            )}
          </div>
        ))}
      </div>

    </SectionContainer>
  )
}
