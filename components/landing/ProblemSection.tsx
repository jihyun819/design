import { SectionContainer } from './common/SectionContainer'
import { HelpCircle, ArrowRight } from 'lucide-react'
import { SectionHeader } from './common/SectionHeader'

import type { ContentSection } from '@/types/landing-sections'

interface ProblemSectionProps {
  content?: ContentSection
  content2?: ContentSection
}

/**
 * 문제 제기 섹션 (Flow D: 균형 잡힌 문제-발견)
 * - 과장 없이 "왜 안 맞았을까?" 질문 유도
 * - 용신 개념을 자연스럽게 도입
 */
export function ProblemSection({ content }: ProblemSectionProps) {
  const title = content?.title || '운세를 봤는데 왜 안 맞았을까요?'
  const subtitle = content?.subtitle || '대부분의 운세가 놓치는 한 가지'

  return (
    <SectionContainer background="primary" padding="lg" maxWidth="lg">
      <SectionHeader
        title={title}
        subtitle={subtitle}
        align="center"
      />

      <div className="max-w-2xl mx-auto space-y-8 px-4">
        {/* 시중 운세의 공식 */}
        <div className="p-5 bg-[#1A1A2E] border border-[#B76E79]/30 rounded-xl space-y-4">
          <p className="text-body text-white/90 break-keep">
            시중 운세는 이런 공식을 씁니다:
          </p>
          <div className="space-y-2 text-body-sm text-white/70">
            <p>• "재성운 = 돈 들어옴"</p>
            <p>• "관성운 = 직장운 좋음"</p>
            <p>• "식상운 = 표현력 상승"</p>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <HelpCircle className="size-5 text-[#C5A572]" />
            <p className="text-body font-semibold text-[#C5A572] break-keep">
              🤔 근데 왜 안 맞았을까요?
            </p>
          </div>
        </div>

        {/* 핵심 문제점 */}
        <div className="text-center space-y-3">
          <p className="text-lg font-bold text-white break-keep">
            이 공식에는 <span className="text-[#B76E79]">"당신"</span>이 빠져 있습니다.
          </p>
        </div>

        {/* 용신에 따른 차이 */}
        <div className="p-5 bg-[#1A1A2E] border border-[#C5A572]/30 rounded-xl space-y-4">
          <p className="text-body text-white/90 break-keep">
            같은 재성운이라도:
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 bg-[#C5A572]/10 rounded-lg text-center">
              <p className="text-xs text-[#C5A572] mb-2 font-medium">용신이 재성인 사람</p>
              <p className="font-semibold text-white">수입 증가 💰</p>
              <p className="text-sm text-white/70 mt-1">투자 성공</p>
            </div>
            <div className="p-4 bg-red-900/20 rounded-lg text-center">
              <p className="text-xs text-red-300 mb-2 font-medium">기신이 재성인 사람</p>
              <p className="font-semibold text-white">지출 증가 💸</p>
              <p className="text-sm text-white/70 mt-1">투자 실패</p>
            </div>
          </div>
        </div>

        {/* 결론 */}
        <div className="flex items-center justify-center gap-3 p-4 bg-[#1A1A2E] border border-[#C5A572]/40 rounded-xl">
          <ArrowRight className="size-5 text-[#C5A572]" />
          <p className="text-body font-bold text-[#C5A572] break-keep">
            용신을 모르면 운세는 동전 던지기입니다.
          </p>
        </div>
      </div>
    </SectionContainer>
  )
}
