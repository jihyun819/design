import { SectionContainer } from './common/SectionContainer'
import { Lock, FileText, TrendingUp, Calendar } from 'lucide-react'
import { SectionHeader } from './common/SectionHeader'

import type { ContentSection } from '@/types/landing-sections'

interface ReportPreviewSectionProps {
  content?: ContentSection
}

/**
 * 리포트 미리보기 섹션 (통합)
 * - 실제 리포트 예시 박스 (블러 처리)
 * - 리포트에서 받을 수 있는 것 3개 bullet
 * - CTA 없음 (PricingSection으로 유도)
 *
 * 통합: ReportPreviewSection + ReportStructureSection
 */
export function ReportPreviewSection({ content }: ReportPreviewSectionProps) {
  const title = content?.title || '리포트 미리보기'
  const subtitle = content?.subtitle || '📋 실제 리포트는 이렇게 구성됩니다'

  const reportFeatures = [
    {
      icon: FileText,
      title: '2026년 유년명궁 분석',
      description: '올해 당신의 테마와 핵심 키워드를 정확히 짚어드립니다',
    },
    {
      icon: TrendingUp,
      title: '월별 운세 흐름',
      description: '12개월 각각의 기회와 주의점을 상세히 안내합니다',
    },
    {
      icon: Calendar,
      title: '실전 조언',
      description: '구체적인 행동 가이드와 타이밍을 제시합니다',
    },
  ]

  return (
    <SectionContainer background="secondary" padding="lg" maxWidth="lg">
      <SectionHeader
        title={title}
        subtitle={subtitle}
        align="center"
      />

      {/* 예시 리포트 박스 */}
      <div className="max-w-2xl mx-auto mb-12">
        <div className="p-8 bg-gradient-to-br from-[#1A1A2E] to-[#0F0F1A] border border-[#B76E79]/30 rounded-2xl shadow-xl space-content">
          {/* 리포트 헤더 */}
          <div className="pb-4 border-b border-[#B76E79]/20">
            <p className="text-xs font-medium tracking-widest text-[#B76E79] uppercase mb-2">2026년 나의 테마</p>
            <p className="text-lg md:text-xl font-bold text-white leading-tight break-keep">
              김OO님의 2026년 유년명궁: 관록궁(官祿宮)
            </p>
          </div>

          {/* 올해의 키워드 */}
          <div>
            <p className="text-sm font-semibold tracking-wide text-[#D4A5A5] mb-2">올해의 키워드</p>
            <h3 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#B76E79] to-[#D4A5A5] bg-clip-text text-transparent mb-4 leading-[1.35] break-keep">
              &quot;커리어 재정립의 해&quot;
            </h3>
          </div>

          {/* 설명 (간소화) */}
          <div className="space-tight text-white/90 text-base md:text-lg leading-[1.7] break-keep">
            <p>
              2026년, 당신의 유년명궁은 <strong className="text-[#B76E79]">관록궁</strong>에 위치합니다.
              직업, 사업, 사회적 성취를 관장하는 궁입니다.
            </p>
            <p className="font-semibold text-[#B76E79] leading-[1.4] break-keep">
              이 구조가 의미하는 건…
            </p>
          </div>

          {/* 블러 영역 */}
          <div className="relative">
            <div className="blur-md select-none pointer-events-none">
              <p className="text-white/60">
                ██████████████████████████
                <br />
                ██████████████████████████
              </p>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="p-4 bg-[#1A1A2E]/90 backdrop-blur-sm border border-[#B76E79]/40 rounded-xl flex items-center gap-3">
                <Lock className="size-5 text-[#B76E79]" aria-hidden="true" />
                <span className="text-sm font-semibold text-[#D4A5A5]">
                  전체 리포트에서 확인하기
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 리포트 구성 3가지 */}
      <div className="max-w-3xl mx-auto">
        <h3 className="text-xl md:text-2xl font-bold text-white mb-8 text-center leading-[1.35] break-keep">
          리포트에서 받을 수 있는 것
        </h3>

        <div className="grid md:grid-cols-3 gap-6">
          {reportFeatures.map((feature, index) => (
            <div
              key={index}
              className="p-6 bg-[#1A1A2E] border border-[#B76E79]/20 rounded-2xl text-center hover:border-[#B76E79]/40 transition-colors"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 mb-4 bg-gradient-to-r from-[#B76E79] to-[#D4A5A5] rounded-xl">
                <feature.icon className="size-6 text-[#0F0F1A]" aria-hidden="true" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2 leading-tight break-keep">
                {feature.title}
              </h4>
              <p className="text-white/70 text-sm leading-relaxed break-keep">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </SectionContainer>
  )
}
