'use client'

import { TopicRecommendation, TopicDomain } from '@/types/report'
import { Sparkles, TrendingUp, Heart, Briefcase, GraduationCap, Activity } from 'lucide-react'

interface TopicRecommendationsProps {
  recommendations: TopicRecommendation[]
}

const DOMAIN_CONFIG: Record<TopicDomain, {
  label: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  bgColor: string
  borderColor: string
}> = {
  wealth: {
    label: '재물운',
    icon: TrendingUp,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/30',
  },
  career: {
    label: '사업/직장운',
    icon: Briefcase,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
  },
  love: {
    label: '애정운',
    icon: Heart,
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/10',
    borderColor: 'border-pink-500/30',
  },
  health: {
    label: '건강운',
    icon: Activity,
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
  },
  study: {
    label: '학업운',
    icon: GraduationCap,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/30',
  },
}

const SOURCE_LABEL: Record<string, string> = {
  myeongli: '명리학',
  zami: '자미두수',
  both: '명리학+자미두수',
}

export default function TopicRecommendations({ recommendations }: TopicRecommendationsProps) {
  if (!recommendations || recommendations.length === 0) {
    return null
  }

  return (
    <div className="card-mystic mb-6 overflow-hidden">
      {/* 헤더 */}
      <div className="px-6 py-4 bg-gradient-to-r from-[#1A1A2E] via-[#2D2D44] to-[#1A1A2E]">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-[#C5A572]" />
          <h3 className="text-sm font-medium text-[#D4B896] tracking-wide uppercase">
            2026년 주목할 운세
          </h3>
        </div>
        <p className="text-xs text-[#9B9BAB] mt-1">
          AI가 분석한 올해 중요한 흐름입니다
        </p>
      </div>

      <div className="divider-gold" />

      {/* 추천 목록 */}
      <div className="p-6 space-y-4">
        {recommendations.map((rec, index) => {
          const config = DOMAIN_CONFIG[rec.domain]
          const Icon = config.icon
          const scorePercent = Math.round(rec.score * 100)

          return (
            <div
              key={`${rec.domain}-${index}`}
              className={`relative p-4 rounded-xl border ${config.borderColor} ${config.bgColor} transition-all duration-300 hover:scale-[1.02]`}
            >
              {/* 도메인 헤더 */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Icon className={`size-5 ${config.color}`} />
                  <span className="font-medium text-[#F5EFE6]">{config.label}</span>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`text-xs font-semibold ${config.color}`}>
                    {scorePercent}점
                  </span>
                  <span className="text-[10px] text-[#9B9BAB]">
                    {SOURCE_LABEL[rec.source]}
                  </span>
                </div>
              </div>

              {/* 점수 바 */}
              <div className="h-1.5 bg-[#2D2D44] rounded-full overflow-hidden mb-3">
                <div
                  className={`h-full bg-gradient-to-r ${config.color.replace('text-', 'from-')} to-transparent transition-all duration-500`}
                  style={{ width: `${scorePercent}%` }}
                />
              </div>

              {/* 이유 */}
              <div className="space-y-1.5">
                {rec.reasons.slice(0, 2).map((reason, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-sm text-[#9B9BAB]">
                    <span className="text-[#C5A572] mt-0.5">•</span>
                    <span className="flex-1">{reason}</span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* 푸터 안내 */}
      <div className="px-6 pb-4">
        <p className="text-xs text-center text-[#9B9BAB]">
          위 주제들은 명리학과 자미두수를 교차 분석하여 선정되었습니다
        </p>
      </div>
    </div>
  )
}
