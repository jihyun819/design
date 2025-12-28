import { SectionContainer } from './common/SectionContainer'
import { SectionHeader } from './common/SectionHeader'
import { REPORT_STEPS } from '@/types/landing'
import type { StepsContent } from '@/types/landing-sections'

/**
 * 리포트 구성 안내 섹션 - 모던 카드 레이아웃
 * 리포트의 구체적인 구성과 가치 전달
 */
export function ReportStructureSection({ content }: { content?: StepsContent } = {}) {
  const title = content?.title || '2026 신년운세 리포트, 이렇게 구성됩니다'
  const subtitle = content?.subtitle
  const steps = content?.steps || REPORT_STEPS

  return (
    <SectionContainer background="primary" padding="lg" maxWidth="xl">
      <SectionHeader
        title={title}
        subtitle={subtitle}
        align="center"
      />

      {/* 모던 카드 그리드 */}
      <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {steps.map((step) => (
          <div
            key={step.number}
            className="group relative p-6 bg-[#1A1A2E] border border-[#B76E79]/20 rounded-2xl hover:border-[#B76E79]/40 transition-all duration-300"
          >
            {/* 스텝 번호 뱃지 */}
            <div className="absolute -top-3 left-6">
              <span className="inline-flex items-center justify-center px-3 py-1 bg-gradient-to-r from-[#B76E79] to-[#D4A5A5] text-[#0F0F1A] text-xs font-bold rounded-full">
                {String(step.number).padStart(2, '0')}
              </span>
            </div>

            {/* 콘텐츠 */}
            <div className="pt-2">
              <h3 className="text-lg font-bold text-[#F5EFE6] mb-3 leading-tight break-keep">
                {step.title}
              </h3>

              <p className="text-[#F5EFE6]/70 text-sm leading-relaxed break-keep">
                {step.description}
              </p>

              {step.highlight && (
                <p className="mt-4 pt-4 border-t border-[#B76E79]/10 text-[#B76E79] text-sm font-medium leading-relaxed break-keep">
                  {step.highlight}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 하단 강조 */}
      <div className="mt-12 text-center max-w-xl mx-auto">
        <p className="text-[#F5EFE6]/60 text-sm leading-relaxed">
          웹에서 바로 확인 · PDF 다운로드 없이 언제 어디서나 간편하게
        </p>
      </div>
    </SectionContainer>
  )
}
