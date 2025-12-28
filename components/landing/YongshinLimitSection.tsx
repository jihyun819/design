import { SectionContainer } from './common/SectionContainer'
import { SectionHeader } from './common/SectionHeader'
import { HelpCircle, AlertTriangle, ArrowRight, Calendar } from 'lucide-react'

/**
 * 용신의 함정 섹션 (브릿지)
 * Flow D 개선: Problem → Differentiator 사이 감정선 연결
 *
 * 핵심 메시지:
 * 1. "용신만 알면 되나요?" → 용신 만능설 비판
 * 2. 시중 서비스의 문제점 (구체적 사례)
 * 3. 명리학 한계 → 자미두수 필요성
 */
export function YongshinLimitSection() {
  return (
    <SectionContainer background="secondary" padding="md" maxWidth="lg">
      <SectionHeader
        title="근데 용신만 알면 될까요?"
        subtitle="시중 서비스들의 패턴"
        align="center"
      />

      <div className="max-w-2xl mx-auto space-y-8">
        {/* Part 1: 시중 용신 서비스 사례 */}
        <div className="p-5 bg-[#0F0F1A] border border-[#B76E79]/30 rounded-xl space-y-4">
          <p className="text-body text-white/90 break-keep">
            시중에서 용신 알려주는 곳 많습니다.
            <br />
            근데 대부분 이렇게 끝나더라고요:
          </p>

          <div className="p-4 bg-[#1A1A2E] rounded-lg border border-white/10">
            <p className="text-sm text-white/70 font-medium mb-3">
              "당신의 용신은 수(水)입니다"
            </p>
            <div className="space-y-2 text-body-sm text-white/60">
              <p>→ 검은색 옷을 입으세요</p>
              <p>→ 북쪽 방향이 좋아요</p>
              <p>→ 물 관련 직업을 하세요</p>
              <p>→ 숫자 1, 6이 행운입니다</p>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <HelpCircle className="size-5 text-[#C5A572]" />
            <p className="text-body font-semibold text-[#C5A572] break-keep">
              🤔 근데 2026년에 뭘 하라는 건가요?
            </p>
          </div>
        </div>

        {/* Part 2: 왜 이게 문제인지 */}
        <div className="p-5 bg-[#1A1A2E] border border-amber-500/30 rounded-xl space-y-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="size-5 text-amber-400 flex-shrink-0" />
            <h3 className="text-lg font-bold text-amber-300 break-keep">
              용신만 알아선 부족합니다
            </h3>
          </div>

          <div className="space-y-3 text-body-sm">
            <div className="flex items-start gap-3">
              <span className="text-red-400">✗</span>
              <p className="text-white/80 break-keep">
                용신운이 와도, <span className="text-white font-medium">원국과 어떻게 부딪히는지</span> 봐야 합니다
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-red-400">✗</span>
              <p className="text-white/80 break-keep">
                세운이 들어왔을 때 <span className="text-white font-medium">함께 어떻게 작용하는지</span> 봐야 합니다
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-red-400">✗</span>
              <p className="text-white/80 break-keep">
                이걸 못 보면 결국 <span className="text-amber-300 font-semibold">단식 판단</span>이 됩니다
              </p>
            </div>
          </div>

          <p className="text-white/60 text-sm pt-2 break-keep">
            → 그래서 용신만 찾다가 망하는 경우가 생깁니다
          </p>
        </div>

        {/* Part 3: 명리학 한계 + 자미두수 보완 */}
        <div className="p-5 bg-[#0F0F1A] border border-[#C5A572]/30 rounded-xl space-y-4">
          <h3 className="text-lg font-bold text-white break-keep text-center">
            명리학의 한계, 자미두수의 보완
          </h3>

          <div className="grid grid-cols-2 gap-4 mt-4">
            {/* 명리학 */}
            <div className="p-4 bg-[#1A1A2E] rounded-lg text-center">
              <p className="text-xs text-white/60 mb-2 font-medium">사주명리</p>
              <p className="font-semibold text-white mb-2">대운까지는 OK</p>
              <p className="text-sm text-white/60">
                세운부터 너무 복잡
              </p>
            </div>
            {/* 자미두수 */}
            <div className="p-4 bg-[#C5A572]/10 border border-[#C5A572]/30 rounded-lg text-center">
              <p className="text-xs text-[#C5A572] mb-2 font-medium">자미두수</p>
              <p className="font-semibold text-white mb-2">세운 흐름 보완</p>
              <p className="text-sm text-[#C5A572]">
                12개월 월별 분석
              </p>
            </div>
          </div>

          {/* 예시 */}
          <div className="mt-4 p-4 bg-[#1A1A2E] rounded-lg border border-[#C5A572]/20">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="size-4 text-[#C5A572]" />
              <p className="text-sm font-medium text-[#C5A572]">예시</p>
            </div>
            <p className="text-body-sm text-white/80 break-keep leading-relaxed">
              "용신은 화(火)인데,<br />
              <span className="text-amber-300">2026년 3월</span>에는 화가 과해져서 오히려 조심.<br />
              <span className="text-emerald-400">6월</span>부터 균형 잡히면서 기회."
            </p>
            <p className="text-sm text-white/60 mt-3 break-keep">
              → 이렇게 <span className="text-[#C5A572] font-semibold">시기별로 구체적</span>으로 말씀드립니다
            </p>
          </div>
        </div>

        {/* 결론 브릿지 */}
        <div className="flex items-center justify-center gap-3 p-4 bg-[#1A1A2E] border border-[#C5A572]/40 rounded-xl">
          <ArrowRight className="size-5 text-[#C5A572]" />
          <p className="text-body font-bold text-[#C5A572] break-keep">
            이런 분석이 가능하려면 이게 필요합니다
          </p>
        </div>
      </div>
    </SectionContainer>
  )
}
