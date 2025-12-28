'use client'

import { useState, useCallback } from 'react'
import type {
  SubmitResponseRequest,
  SubmitResponseResponse,
  QuestionResponseState,
} from '@/types/interactive-question'

interface UseQuestionResponseOptions {
  onSuccess?: (response: SubmitResponseResponse) => void
  onError?: (error: string) => void
}

interface UseQuestionResponseReturn {
  responses: Record<string, QuestionResponseState>
  totalPoints: number
  submitResponse: (request: Omit<SubmitResponseRequest, 'user_id'>) => Promise<SubmitResponseResponse | null>
  isSubmitting: (questionId: string) => boolean
  isSubmitted: (questionId: string) => boolean
  getResponse: (questionId: string) => number | null
}

/**
 * 동적 질문 응답 제출 훅
 *
 * 사용자의 질문 응답을 관리하고 서버에 제출합니다.
 */
export function useQuestionResponse(
  options: UseQuestionResponseOptions = {}
): UseQuestionResponseReturn {
  const { onSuccess, onError } = options

  const [responses, setResponses] = useState<Record<string, QuestionResponseState>>({})
  const [totalPoints, setTotalPoints] = useState(0)

  const submitResponse = useCallback(
    async (
      request: Omit<SubmitResponseRequest, 'user_id'>
    ): Promise<SubmitResponseResponse | null> => {
      const { question_id } = request

      // 이미 제출 중이거나 제출 완료된 경우
      const current = responses[question_id]
      if (current?.isSubmitting || current?.isSubmitted) {
        return null
      }

      // 제출 중 상태로 변경
      setResponses((prev) => ({
        ...prev,
        [question_id]: {
          questionId: question_id,
          value: request.response_value,
          isSubmitted: false,
          isSubmitting: true,
        },
      }))

      try {
        const res = await fetch('/api/question-responses/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(request),
        })

        if (!res.ok) {
          throw new Error('응답 제출에 실패했습니다.')
        }

        const data: SubmitResponseResponse = await res.json()

        if (data.success) {
          // 제출 완료 상태로 변경
          setResponses((prev) => ({
            ...prev,
            [question_id]: {
              questionId: question_id,
              value: request.response_value,
              isSubmitted: true,
              isSubmitting: false,
            },
          }))

          // 포인트 누적
          if (data.points_granted) {
            setTotalPoints((prev) => prev + data.points_granted!)
          }

          onSuccess?.(data)
          return data
        } else {
          throw new Error(data.error || '응답 제출에 실패했습니다.')
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : '알 수 없는 오류'

        // 에러 상태로 복원
        setResponses((prev) => ({
          ...prev,
          [question_id]: {
            questionId: question_id,
            value: null,
            isSubmitted: false,
            isSubmitting: false,
          },
        }))

        onError?.(errorMessage)
        return null
      }
    },
    [responses, onSuccess, onError]
  )

  const isSubmitting = useCallback(
    (questionId: string): boolean => {
      return responses[questionId]?.isSubmitting ?? false
    },
    [responses]
  )

  const isSubmitted = useCallback(
    (questionId: string): boolean => {
      return responses[questionId]?.isSubmitted ?? false
    },
    [responses]
  )

  const getResponse = useCallback(
    (questionId: string): number | null => {
      return responses[questionId]?.value ?? null
    },
    [responses]
  )

  return {
    responses,
    totalPoints,
    submitResponse,
    isSubmitting,
    isSubmitted,
    getResponse,
  }
}
