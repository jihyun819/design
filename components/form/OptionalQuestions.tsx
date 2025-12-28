'use client'

import { useState } from 'react'
import { Label } from '@/components/ui-base/label'
import { Input } from '@/components/ui-base/input'
import { Textarea } from '@/components/ui-base/textarea'
// Select UI 컴포넌트는 admin-light CSS 변수 충돌로 인해 사용자 폼에서 네이티브 select 사용
import { Card } from '@/components/ui-base/card'
import type { CustomQuestion, TextConfig, NumberConfig, DateConfig, SelectConfig } from '@/types/admin'
import type { CustomAnswer } from '@/types/form'
import { validateAnswer, type AnswerValidationResult } from '@/lib/validations/question'

interface OptionalQuestionsProps {
  questions: CustomQuestion[]
  answers: CustomAnswer[]
  onAnswerChange: (questionId: string, answer: string | number) => void
  disabled?: boolean
}

export default function OptionalQuestions({
  questions,
  answers,
  onAnswerChange,
  disabled = false
}: OptionalQuestionsProps) {
  // 정렬된 질문 목록 (order_index 기준)
  const sortedQuestions = [...questions].sort((a, b) => a.order_index - b.order_index)

  // 유효성 검사 에러 상태
  const [errors, setErrors] = useState<Record<string, string[]>>({})

  const getAnswerValue = (questionId: string): string | number => {
    const answer = answers.find(a => a.questionId === questionId)
    return answer?.answer ?? ''
  }

  // 값 변경 시 유효성 검사
  const handleValueChange = (question: CustomQuestion, value: string | number) => {
    onAnswerChange(question.id, value)

    // 유효성 검사 실행
    const result = validateAnswer(question, value)
    setErrors(prev => ({
      ...prev,
      [question.id]: result.errors,
    }))
  }

  const renderQuestionInput = (question: CustomQuestion) => {
    const value = getAnswerValue(question.id)
    const config = question.config || {}

    switch (question.question_type) {
      case 'text': {
        const textConfig = config as TextConfig

        if (textConfig.isTextarea) {
          return (
            <Textarea
              variant="dark"
              value={value as string}
              onChange={(e) => handleValueChange(question, e.target.value)}
              disabled={disabled}
              placeholder={textConfig.placeholder || '답변을 입력해주세요'}
              rows={textConfig.rows || 3}
              maxLength={textConfig.maxLength}
            />
          )
        }

        return (
          <Input
            type="text"
            variant="dark"
            value={value as string}
            onChange={(e) => handleValueChange(question, e.target.value)}
            disabled={disabled}
            placeholder={textConfig.placeholder || '답변을 입력해주세요'}
            maxLength={textConfig.maxLength}
          />
        )
      }

      case 'number': {
        const numConfig = config as NumberConfig
        return (
          <Input
            type="number"
            variant="dark"
            value={value as number}
            onChange={(e) => handleValueChange(question, e.target.value ? parseFloat(e.target.value) : '')}
            disabled={disabled}
            placeholder={numConfig.placeholder || '숫자를 입력해주세요'}
            min={numConfig.min}
            max={numConfig.max}
            step={numConfig.step || 1}
          />
        )
      }

      case 'date': {
        const dateConfig = config as DateConfig
        return (
          <Input
            type="date"
            variant="dark"
            value={value as string}
            onChange={(e) => handleValueChange(question, e.target.value)}
            disabled={disabled}
            min={dateConfig.minDate}
            max={dateConfig.maxDate}
          />
        )
      }

      case 'select': {
        const selectConfig = config as SelectConfig
        const options = selectConfig.options || question.options || []

        // 사용자 폼은 다크 테마이므로 네이티브 select 사용 (admin-light CSS 변수 충돌 방지)
        return (
          <select
            value={value as string || ''}
            onChange={(e) => handleValueChange(question, e.target.value)}
            disabled={disabled}
            className="w-full h-10 px-3 rounded-md bg-[#0F0F1A]/60 border border-[#C5A572]/30 text-[#F5EFE6] focus:border-[#C5A572] focus:outline-none focus:ring-1 focus:ring-[#C5A572] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="" className="bg-[#1A1A2E] text-[#9B9BAB]">
              {selectConfig.placeholder || '선택해주세요'}
            </option>
            {options.map((option, index) => (
              <option
                key={index}
                value={option.trim()}
                className="bg-[#1A1A2E] text-[#F5EFE6]"
              >
                {option.trim()}
              </option>
            ))}
          </select>
        )
      }

      default:
        return null
    }
  }

  if (sortedQuestions.length === 0) {
    return null
  }

  return (
    <Card variant="dark" className="p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2 text-[#F5EFE6]">추가 질문</h3>
        <p className="text-sm text-[#9B9BAB]">
          더 정확한 분석을 위한 선택적 질문입니다.
        </p>
      </div>

      <div className="space-y-5">
        {sortedQuestions.map((question) => {
          const questionErrors = errors[question.id] || []
          const isRequired = question.config?.isRequired
          const helpText = question.config?.helpText

          return (
            <div key={question.id} className="space-y-2">
              <Label htmlFor={`question-${question.id}`} variant="dark" className="text-base font-medium">
                {question.question_text}
                {isRequired && <span className="text-[#D4B896] ml-1">*</span>}
              </Label>

              {helpText && (
                <p className="text-sm text-[#9B9BAB]">{helpText}</p>
              )}

              {renderQuestionInput(question)}

              {/* 유효성 검사 에러 표시 */}
              {questionErrors.length > 0 && (
                <div className="text-sm text-red-500">
                  {questionErrors.map((error, idx) => (
                    <p key={idx}>{error}</p>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
