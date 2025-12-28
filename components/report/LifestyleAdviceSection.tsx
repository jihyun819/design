'use client'

import { LifestyleCuration, LifestyleCategory } from '@/types/report'

interface LifestyleAdviceSectionProps {
  curations: LifestyleCuration[]
}

// 카테고리별 메타데이터
const CATEGORY_META: Record<LifestyleCategory, { name: string; icon: string; color: string }> = {
  food: { name: '음식', icon: '🍽️', color: 'from-amber-500/20 to-orange-500/10' },
  color: { name: '색상', icon: '🎨', color: 'from-pink-500/20 to-purple-500/10' },
  direction: { name: '방향', icon: '🧭', color: 'from-blue-500/20 to-cyan-500/10' },
  number: { name: '숫자', icon: '🔢', color: 'from-green-500/20 to-emerald-500/10' },
  time: { name: '시간', icon: '⏰', color: 'from-indigo-500/20 to-violet-500/10' },
  activity: { name: '활동', icon: '🏃', color: 'from-red-500/20 to-rose-500/10' },
  place: { name: '장소', icon: '📍', color: 'from-teal-500/20 to-cyan-500/10' },
}

// 오행별 색상
const OHAENG_COLORS: Record<string, string> = {
  '목': 'text-green-400',
  '화': 'text-red-400',
  '토': 'text-yellow-400',
  '금': 'text-slate-300',
  '수': 'text-blue-400',
}

export default function LifestyleAdviceSection({ curations }: LifestyleAdviceSectionProps) {
  if (!curations || curations.length === 0) return null

  // 우선순위로 정렬
  const sortedCurations = [...curations].sort((a, b) => a.priority - b.priority)

  return (
    <div className="card-mystic overflow-hidden">
      {/* 헤더 */}
      <div className="px-6 py-4 bg-gradient-to-r from-[#1A1A2E] via-[#2D2D44] to-[#1A1A2E]">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-[#C5A572]/20 to-[#D4B896]/10 flex items-center justify-center border border-[#C5A572]/30">
            <span className="text-lg">✨</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#F5EFE6] font-serif">
              나에게 맞는 라이프스타일
            </h2>
            <p className="text-xs text-[#9B9BAB]">오행 균형을 위한 맞춤 추천</p>
          </div>
        </div>
      </div>

      <div className="divider-gold" />

      {/* 큐레이션 카드 그리드 */}
      <div className="p-4 grid grid-cols-2 gap-3">
        {sortedCurations.map((curation, index) => {
          const meta = CATEGORY_META[curation.category] || {
            name: curation.category,
            icon: '✦',
            color: 'from-gray-500/20 to-slate-500/10'
          }
          const ohaengColor = OHAENG_COLORS[curation.ohaeng_basis] || 'text-[#D4B896]'

          return (
            <div
              key={`${curation.category}-${index}`}
              className="relative group rounded-xl overflow-hidden bg-[#1A1A2E] border border-[#C5A572]/20 hover:border-[#C5A572]/40 transition-all duration-300"
            >
              {/* 배경 그라데이션 */}
              <div className={`absolute inset-0 bg-gradient-to-br ${meta.color} opacity-50`} />

              <div className="relative p-4">
                {/* 카테고리 아이콘 & 라벨 */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">{meta.icon}</span>
                  <span className="text-xs font-medium text-[#9B9BAB] uppercase tracking-wide">
                    {meta.name}
                  </span>
                </div>

                {/* 추천 내용 */}
                <p className="text-[15px] font-medium text-[#F5EFE6] mb-2 leading-snug">
                  {curation.recommendation}
                </p>

                {/* 오행 근거 */}
                {curation.ohaeng_basis && (
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className={`text-sm font-bold ${ohaengColor}`}>
                      {curation.ohaeng_basis}
                    </span>
                    <span className="text-xs text-[#9B9BAB]">기운 보충</span>
                  </div>
                )}

                {/* 추천 이유 (hover시 표시) */}
                {curation.reason && (
                  <p className="text-xs text-[#9B9BAB] line-clamp-2 group-hover:line-clamp-none transition-all">
                    {curation.reason}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* 하단 안내 */}
      <div className="px-4 pb-4">
        <div className="bg-[#2D2D44]/50 rounded-lg px-4 py-3">
          <p className="text-xs text-[#9B9BAB] text-center">
            사주의 오행 균형을 맞추기 위한 개인화된 추천입니다
          </p>
        </div>
      </div>
    </div>
  )
}
