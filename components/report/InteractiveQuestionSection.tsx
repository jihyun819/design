'use client'

import { useEffect, useState } from 'react'
import { MessageCircle, Sparkles, Gift } from 'lucide-react'
import QuestionResponseCard from './QuestionResponseCard'
import { useQuestionResponse } from '@/hooks/report/useQuestionResponse'
import type { InteractiveQuestion } from '@/types/report'

interface InteractiveQuestionSectionProps {
  questions: InteractiveQuestion[]
  reportId: string
  userId?: string
  sectionIndex?: number
}

export default function InteractiveQuestionSection({
  questions,
  reportId,
  userId,
  sectionIndex = 0,
}: InteractiveQuestionSectionProps) {
  const [showPointsToast, setShowPointsToast] = useState(false)
  const [lastEarnedPoints, setLastEarnedPoints] = useState(0)

  const {
    totalPoints,
    submitResponse,
    isSubmitting,
    isSubmitted,
    getResponse,
  } = useQuestionResponse({
    onSuccess: (response) => {
      if (response.points_granted && response.points_granted > 0) {
        setLastEarnedPoints(response.points_granted)
        setShowPointsToast(true)
      }
    },
    onError: (error) => {
      console.error('Question response error:', error)
    },
  })

  // 포인트 토스트 자동 숨김
  useEffect(() => {
    if (showPointsToast) {
      const timer = setTimeout(() => setShowPointsToast(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [showPointsToast])

  const handleSubmit = async (question: InteractiveQuestion, index: number, value: number) => {
    const questionId = question.id || `q-${sectionIndex}-${index}`

    await submitResponse({
      report_id: reportId,
      question_id: questionId,
      question_category: question.question_type,
      response_value: value,
      hypothesis_type: question.hypothesis_type,
      generated_question_text: question.is_dynamic ? question.question_text : undefined,
    })
  }

  // 질문이 없으면 렌더링하지 않음
  if (!questions || questions.length === 0) {
    return null
  }

  const answeredCount = questions.filter((_, idx) => {
    const questionId = questions[idx].id || `q-${sectionIndex}-${idx}`
    return isSubmitted(questionId)
  }).length

  const allAnswered = answeredCount === questions.length

  return (
    <div className="card-mystic overflow-hidden relative">
      {/* 포인트 토스트 */}
      {showPointsToast && (
        <div className="absolute top-2 right-2 z-20 animate-bounce">
          <div className="bg-green-500 text-white px-3 py-1.5 rounded-full text-sm font-bold flex items-center gap-1.5 shadow-lg">
            <Gift className="size-4" />
            +{lastEarnedPoints}P
          </div>
        </div>
      )}

      {/* 헤더 */}
      <div className="px-6 py-4 bg-gradient-to-r from-[#1A1A2E] via-[#2D2D44] to-[#1A1A2E]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="size-4 text-[#C5A572]" />
            <h3 className="text-sm font-medium text-[#D4B896]">팩트 체크</h3>
            <span className="text-xs text-[#9B9BAB]">
              ({answeredCount}/{questions.length})
            </span>
          </div>

          {/* 누적 포인트 */}
          {totalPoints > 0 && (
            <div className="flex items-center gap-1 text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded-full">
              <Sparkles className="size-3" />
              <span>+{totalPoints}P 적립</span>
            </div>
          )}
        </div>

        {/* 설명 */}
        <p className="text-xs text-[#9B9BAB] mt-2">
          간단한 질문에 답해주시면 분석 정확도가 높아지고 포인트가 적립됩니다
        </p>
      </div>

      <div className="divider-gold" />

      {/* 질문 목록 */}
      <div className="p-6 space-y-4">
        {questions.map((question, index) => {
          const questionId = question.id || `q-${sectionIndex}-${index}`

          return (
            <QuestionResponseCard
              key={questionId}
              question={question}
              questionIndex={index}
              onSubmit={(value) => handleSubmit(question, index, value)}
              isSubmitted={isSubmitted(questionId)}
              isSubmitting={isSubmitting(questionId)}
              selectedValue={getResponse(questionId)}
            />
          )
        })}
      </div>

      {/* 완료 메시지 */}
      {allAnswered && (
        <div className="px-6 pb-6">
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-2 text-green-400 mb-1">
              <Sparkles className="size-4" />
              <span className="font-medium">모든 질문에 응답 완료!</span>
            </div>
            <p className="text-xs text-[#9B9BAB]">
              소중한 의견 감사합니다. 분석 정확도 향상에 도움이 됩니다.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
