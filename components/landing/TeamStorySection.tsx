import { memo } from 'react'
import { TriangleAlert, Check } from 'lucide-react'
import { SectionContainer } from './common/SectionContainer'
import { SectionHeader } from './common/SectionHeader'

import type { TeamStorySectionProps } from '@/types/landing'
import type { TeamContent } from '@/types/landing-sections'

/**
 * 팀 스토리 섹션 (Flow D: 균형 잡힌 문제-발견)
 * - 왜 만들었는지 + 솔직한 한계 인정
 * - 과장 없이, 점쟁이 느낌 없이
 */
export const TeamStorySection = memo(function TeamStorySection({
  pricing,
  content
}: TeamStorySectionProps & { content?: TeamContent }) {

  const title = content?.title || '왜 이걸 만들었나'
  const subtitle = content?.subtitle || ''

  return (
    <SectionContainer background="secondary" padding="lg" maxWidth="lg">
      <SectionHeader
        title={title}
        subtitle={subtitle}
        align="center"
      />

      <div className="max-w-2xl mx-auto space-y-8">
        {/* Part 1: 시중 AI 운세 분석 */}
        <div className="p-5 bg-[#1A1A2E] border border-[#B76E79]/30 rounded-xl space-y-4">
          <p className="text-body text-white/90 break-keep">
            시중 AI 운세를 분석해봤습니다.
          </p>

          <div className="p-4 bg-[#0F0F1A] rounded-lg space-y-2">
            <p className="text-sm text-white/70 font-medium">"AI 사주로 부업하기" 강의:</p>
            <div className="space-y-1 text-body-sm text-white/60">
              <p>→ GPT에 프롬프트 던지고 복붙</p>
              <p>→ 용신 분석? 없음</p>
              <p>→ 자미두수? 없음</p>
              <p>→ 이론 검증? 없음</p>
            </div>
          </div>

          <p className="text-white/70 text-body-sm">
            이게 지금 돈 받고 팔리고 있습니다.
          </p>
        </div>

        {/* Part 2: 결심 */}
        <div className="text-center space-y-3">
          <p className="text-lg font-bold text-[#C5A572] break-keep">
            "15년 공부한 내가 하면 다르게 할 수 있다."
          </p>
          <p className="text-white/70">
            그래서 직접 만들었습니다.
          </p>
        </div>

        {/* Part 3: 실행 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 bg-[#1A1A2E] border border-[#C5A572]/30 rounded-lg">
            <Check className="size-5 text-[#C5A572] mb-2" />
            <p className="text-sm text-white/90">만세력 엔진 직접 개발</p>
          </div>
          <div className="p-4 bg-[#1A1A2E] border border-[#C5A572]/30 rounded-lg">
            <Check className="size-5 text-[#C5A572] mb-2" />
            <p className="text-sm text-white/90">자미두수 명반 엔진 직접 개발</p>
          </div>
          <div className="p-4 bg-[#1A1A2E] border border-[#C5A572]/30 rounded-lg">
            <Check className="size-5 text-[#C5A572] mb-2" />
            <p className="text-sm text-white/90">30년 경력 스승님의 해석 체계</p>
          </div>
          <div className="p-4 bg-[#1A1A2E] border border-[#C5A572]/30 rounded-lg">
            <Check className="size-5 text-[#C5A572] mb-2" />
            <p className="text-sm text-white/90">15년간 정리한 연구 자료</p>
          </div>
        </div>

        {/* Part 4: 솔직한 한계 인정 */}
        <div className="p-6 bg-amber-900/10 border border-amber-400/30 rounded-xl space-y-4">
          <div className="flex items-center gap-3">
            <TriangleAlert className="size-5 text-amber-400" />
            <h3 className="text-lg font-bold text-amber-300 break-keep">
              솔직히 말씀드립니다
            </h3>
          </div>

          <p className="text-white/80 text-body-sm break-keep">
            100% 맞춘다고 말씀드리지 않겠습니다.<br />
            명리학은 과학이 아닙니다.
          </p>

          <p className="text-white/90 text-body break-keep">
            하지만 15년간 공부하면서<br />
            <span className="text-[#C5A572] font-semibold">"맞았던 순간들"</span>이 분명히 있었습니다.
          </p>

          <div className="p-4 bg-[#1A1A2E] rounded-lg">
            <p className="text-[#C5A572] text-body-sm break-keep">
              날씨 예보처럼,<br />
              100% 맞히진 않지만<br />
              <span className="text-white font-semibold">참고하면 도움이 되는 정보.</span>
            </p>
            <p className="text-white/70 text-sm mt-2">
              그게 저희가 드리려는 겁니다.
            </p>
          </div>
        </div>
      </div>
    </SectionContainer>
  )
})

TeamStorySection.displayName = 'TeamStorySection'
