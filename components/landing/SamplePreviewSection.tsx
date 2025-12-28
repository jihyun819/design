import { Sparkles, Check, Info } from 'lucide-react'

const Icons = {
  sparkles: Sparkles,
  check: Check,
  info: Info,
}

export function SamplePreviewSection() {
  const inclusions = [
    "사주팔자 기본 분석",
    "2026년 병오년 신년 운세",
    "연애/재물/건강/사업운",
    "월별 운세 흐름",
    "실전 사례 비교 분석",
    "개운 방법 및 조언"
  ]

  return (
    <section className="relative bg-[#1A1A2E] py-16 px-4">
      {/* 배경 효과 */}
      <div className="absolute inset-0 stars-bg opacity-30" />

      <div className="container mx-auto max-w-5xl relative z-10">
        {/* 섹션 헤더 */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#F5EFE6] mb-4"
              style={{ fontFamily: "'Noto Serif KR', serif" }}>
            2026 병오년 신년운세 보고서
          </h2>
          <p className="text-base text-[#9B9BAB]">
            이런 내용을 받아보실 수 있어요
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* 샘플 이미지 */}
          <div className="relative">
            {/* 금빛 글로우 효과 */}
            <div className="absolute -inset-4 bg-gradient-to-r from-[#C5A572]/20 via-[#D4B896]/30 to-[#C5A572]/20 blur-2xl rounded-3xl" />

            {/* 샘플 보고서 카드 (블러 처리) */}
            <div className="relative bg-[#0F0F1A] border border-[#C5A572]/30 rounded-2xl p-8 overflow-hidden">
              {/* 블러 처리된 샘플 내용 */}
              <div className="blur-sm select-none">
                <div className="text-center mb-6">
                  <div className="inline-block bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#0F0F1A] px-4 py-2 rounded-full text-sm font-bold mb-4">
                    2026 병오년 신년운세
                  </div>
                  <h3 className="text-2xl font-bold text-[#F5EFE6] mb-2" style={{ fontFamily: "'Noto Serif KR', serif" }}>
                    홍길동님의 운세 보고서
                  </h3>
                  <p className="text-sm text-[#9B9BAB]">1990년 5월 15일 오전 10시</p>
                </div>

                <div className="space-y-4 text-sm text-[#E8DFD0]">
                  <div>
                    <p className="text-[#D4B896] font-semibold mb-2">◆ 사주팔자 기본 분석</p>
                    <p className="leading-relaxed">
                      일간 庚金으로 강건한 성격을 지니셨습니다. 월지 巳火와의 관계로 인해 재성이 강하게 작용하며...
                    </p>
                  </div>
                  <div>
                    <p className="text-[#D4B896] font-semibold mb-2">◆ 2026년 병오년 운세</p>
                    <p className="leading-relaxed">
                      병오년은 귀하에게 중요한 변화의 해가 될 것입니다. 火氣가 강한 해로서 기존의 패턴을 벗어나...
                    </p>
                  </div>
                  <div>
                    <p className="text-[#D4B896] font-semibold mb-2">◆ 실전 사례 비교</p>
                    <p className="leading-relaxed">
                      귀하와 유사한 사주 구조를 가진 분들의 실제 사례를 분석한 결과, 대운 전환기에는...
                    </p>
                  </div>
                </div>
              </div>

              {/* 미리보기 표시 */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F1A] via-transparent to-transparent flex items-center justify-center pointer-events-none">
                <div className="bg-[#1A1A2E]/90 backdrop-blur-md border border-[#C5A572]/40 px-6 py-3 rounded-full">
                  <p className="text-[#D4B896] font-semibold flex items-center gap-2">
                    <Icons.sparkles className="h-4 w-4" />
                    <span>보고서 미리보기</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 포함 항목 리스트 */}
          <div className="space-y-6">
            <div className="card-mystic p-6">
              <h3 className="text-lg font-bold text-[#F5EFE6] mb-4 flex items-center gap-2"
                  style={{ fontFamily: "'Noto Serif KR', serif" }}>
                <Icons.sparkles className="h-5 w-5 text-[#D4B896]" />
                포함 내역
              </h3>
              <ul className="space-y-3">
                {inclusions.map((item, index) => (
                  <li key={index} className="flex items-start gap-3 group">
                    <div className="flex-shrink-0 w-5 h-5 bg-[#C5A572]/20 border border-[#C5A572]/30 rounded-full flex items-center justify-center group-hover:bg-[#C5A572]/30 transition-colors mt-0.5">
                      <Icons.check className="h-3 w-3 text-[#D4B896]" />
                    </div>
                    <span className="text-sm text-[#E8DFD0]">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 선택질문 안내 박스 */}
            <div className="bg-[#0F0F1A] border border-[#C5A572]/30 rounded-xl p-6">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-[#C5A572]/20 border border-[#C5A572]/30 rounded-full flex items-center justify-center">
                  <Icons.info className="h-4 w-4 text-[#D4B896]" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#D4B896] mb-2">
                    💡 더 맞춤형 분석을 받으려면?
                  </h4>
                  <p className="text-sm text-[#9B9BAB] leading-relaxed">
                    선택질문에 성실하게 답변할수록 더욱 맞춤형 분석을 받을 수 있습니다.
                    당신의 현재 상황과 고민을 구체적으로 알려주세요.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
