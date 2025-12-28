'use client'

import { memo } from 'react'
import { Tag, AlertCircle, CheckCircle, FileText } from 'lucide-react'

import type { KeywordRule } from './reviewHelpers'
import { getTargetLabel, getConditionInfo } from './reviewHelpers'

interface KeywordRulesGuideProps {
  rules: KeywordRule[]
  loading?: boolean
}

/**
 * 키워드 규칙 안내 컴포넌트
 * 블로그 리뷰 작성 시 필요한 키워드 조건들을 안내합니다.
 */
export const KeywordRulesGuide = memo(function KeywordRulesGuide({
  rules,
  loading = false
}: KeywordRulesGuideProps) {
  if (loading || rules.length === 0) {
    return null
  }

  return (
    <div className="bg-[#0F0F1A]/80 border border-[#C5A572]/20 rounded-xl p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Tag className="size-5 text-[#C5A572]" />
        <p className="font-semibold text-[#F5EFE6]">리뷰 작성 필수 조건</p>
      </div>

      <div className="space-y-3">
        {rules.map((rule) => {
          const conditionInfo = getConditionInfo(rule.condition)
          return (
            <div
              key={rule.id}
              className={`${conditionInfo.bgColor} ${conditionInfo.borderColor} border rounded-lg p-3`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  {rule.condition.includes('required') ? (
                    <AlertCircle className={`size-4 ${conditionInfo.color}`} />
                  ) : (
                    <CheckCircle className={`size-4 ${conditionInfo.color}`} />
                  )}
                  <span className={`text-sm font-medium ${conditionInfo.color}`}>
                    {conditionInfo.label}
                  </span>
                </div>
                <span className="text-xs text-[#9B9BAB] bg-[#1A1A2E]/60 px-2 py-0.5 rounded">
                  {getTargetLabel(rule.target)}
                </span>
              </div>

              {rule.description && (
                <p className="text-sm text-[#9B9BAB] mb-2">{rule.description}</p>
              )}

              <div className="flex flex-wrap gap-1.5">
                {rule.keywords.map((keyword, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2 py-1 rounded bg-[#1A1A2E]/80 text-[#D4B896] border border-[#C5A572]/20"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-xs text-[#9B9BAB] flex items-start gap-1.5">
        <FileText className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
        <span>위 키워드들이 포함된 블로그 글을 작성해주세요. 필수 조건을 충족해야 승인됩니다.</span>
      </p>
    </div>
  )
})

KeywordRulesGuide.displayName = 'KeywordRulesGuide'
