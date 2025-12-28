import { SectionContainer } from './common/SectionContainer'
import { SectionHeader } from './common/SectionHeader'
import { QuoteBlock } from './common/QuoteBlock'

import type { ContentSection } from '@/types/landing-sections'

// 기본 공감 질문 (DB 데이터가 없을 때 fallback)
const DEFAULT_QUOTES = [
  { text: '"올해는 좀 잘 풀릴까?"', emphasis: false },
  { text: '"이직해도 될까, 더 기다려야 할까?"', emphasis: false },
  { text: '"이 사람이랑 계속 가도 되는 걸까?"', emphasis: false },
]

/**
 * 공감 섹션 - 운세를 보는 진짜 이유
 * 감정적 연결 구축 (핵심 공감 유도만 담당)
 * UX/UI 가이드: 4개 요소로 축소 (헤더 + 3개 인용문 + 마무리)
 */
export function EmpathySection({ content }: { content?: ContentSection } = {}) {
  const title = content?.title || '새해가 되면 한 번쯤 이런 생각하시죠'
  const subtitle = content?.subtitle || '운세를 보는 진짜 이유'
  // slice 제한 제거 - DB에서 가져온 모든 quotes 표시
  const quotes = content?.quotes || DEFAULT_QUOTES

  return (
    <SectionContainer background="secondary" padding="lg" maxWidth="lg">
      <SectionHeader
        title={title}
        subtitle={subtitle}
        align="center"
      />

      {/* 공감 질문 3개 */}
      <div className="max-w-2xl mx-auto space-y-4 mb-10">
        {quotes.map((quote, index) => (
          <QuoteBlock key={index} variant={quote.emphasis ? 'emphasis' : 'default'}>
            {quote.text.startsWith('"') ? quote.text : `"${quote.text}"`}
          </QuoteBlock>
        ))}
      </div>

      {/* 마무리 메시지 */}
      <p className="text-center text-subtitle font-semibold text-[#D4A5A5] break-keep">
        새해를 시작하는 우리만의 작은 의식이니까요.
      </p>
    </SectionContainer>
  )
}
