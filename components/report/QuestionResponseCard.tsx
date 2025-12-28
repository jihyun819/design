'use client'

import { useState } from 'react'
import { Check, Loader2 } from 'lucide-react'
import type { InteractiveQuestion, QuestionOption } from '@/types/report'

interface QuestionResponseCardProps {
  question: InteractiveQuestion
  questionIndex: number
  onSubmit: (value: number) => Promise<void>
  isSubmitted: boolean
  isSubmitting: boolean
  selectedValue: number | null
}

/** 기본 선택지 (동적 질문에 options가 없을 경우) */
const DEFAULT_OPTIONS: QuestionOption[] = [
  { value: 1, label: '정확히 겪었다' },
  { value: 2, label: '비슷한 기운이 있었다' },
  { value: 3, label: '그런 적 없다' },
]

export default function QuestionResponseCard({
  question,
  questionIndex,
  onSubmit,
  isSubmitted,
  isSubmitting,
  selectedValue,
}: QuestionResponseCardProps) {
  const [hoveredValue, setHoveredValue] = useState<number | null>(null)

  const options = question.options?.length ? question.options : DEFAULT_OPTIONS

  const handleSelect = async (value: number) => {
    if (isSubmitted || isSubmitting) return
    await onSubmit(value)
  }

  return (
    <div
      className={`
        relative rounded-xl border p-4 transition-all duration-300
        ${isSubmitted
          ? 'bg-[#1A1A2E]/50 border-green-500/30'
          : 'bg-[#1A1A2E]/80 border-[#C5A572]/20 hover:border-[#C5A572]/40'
        }
      `}
    >
      {/* 질문 번호 뱃지 */}
      <div className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-[#C5A572] flex items-center justify-center text-xs font-bold text-[#0F0F1A]">
        {questionIndex + 1}
      </div>

      {/* 제출 완료 표시 */}
      {isSubmitted && (
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
          <Check className="size-3 text-white" />
        </div>
      )}

      {/* 질문 텍스트 */}
      <p className="text-[#F5EFE6] text-sm leading-relaxed mb-4 pl-4">
        {question.question_text}
      </p>

      {/* 통계 컨텍스트 (있을 경우) */}
      {question.suggested_answer && question.is_dynamic && (
        <p className="text-xs text-[#9B9BAB] mb-3 pl-4 italic">
          {question.suggested_answer}
        </p>
      )}

      {/* 선택지 */}
      <div className="space-y-2 pl-4">
        {options.map((option) => {
          const isSelected = selectedValue === option.value
          const isHovered = hoveredValue === option.value

          return (
            <button
              key={option.value}
              onClick={() => handleSelect(option.value)}
              onMouseEnter={() => setHoveredValue(option.value)}
              onMouseLeave={() => setHoveredValue(null)}
              disabled={isSubmitted || isSubmitting}
              className={`
                w-full text-left px-4 py-3 rounded-lg text-sm
                transition-all duration-200
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]
                ${isSubmitting ? 'cursor-wait' : isSubmitted ? 'cursor-default' : 'cursor-pointer'}
                ${
                  isSelected
                    ? 'bg-[#C5A572]/20 border border-[#C5A572] text-[#D4B896]'
                    : isHovered && !isSubmitted
                    ? 'bg-[#2D2D44]/80 border border-[#C5A572]/40 text-[#F5EFE6]'
                    : 'bg-[#2D2D44]/50 border border-transparent text-[#9B9BAB]'
                }
                ${isSubmitted && !isSelected ? 'opacity-50' : ''}
              `}
            >
              <div className="flex items-center gap-3">
                {/* 라디오 인디케이터 */}
                <div
                  className={`
                    w-4 h-4 rounded-full border-2 flex items-center justify-center
                    transition-all duration-200
                    ${
                      isSelected
                        ? 'border-[#C5A572] bg-[#C5A572]'
                        : 'border-[#9B9BAB]/50'
                    }
                  `}
                >
                  {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-[#0F0F1A]" />}
                </div>

                {/* 선택지 라벨 */}
                <span className="flex-1">{option.label}</span>

                {/* 로딩 인디케이터 */}
                {isSubmitting && isSelected && (
                  <Loader2 className="size-4 animate-spin text-[#C5A572]" />
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
