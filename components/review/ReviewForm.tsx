'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui-base/button'
import { Textarea } from '@/components/ui-base/textarea'
import { Card } from '@/components/ui-base/card'
import { Label } from '@/components/ui-base/label'
import StarRating from './StarRating'
import { Alert, AlertDescription } from '@/components/ui-base/alert'
import { toast } from 'sonner'
import { submitInternalReview } from '@/lib/services/reviewService'
import { validateInternalReview } from '@/lib/validations/reviewValidation'

interface ReviewFormProps {
  reportId: string
  onSuccess?: () => void
  isPublic?: boolean
}

export default function ReviewForm({
  reportId,
  onSuccess,
  isPublic = true
}: ReviewFormProps) {
  const [rating, setRating] = useState<number>(5)
  const [comment, setComment] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // 검증 (Validation Layer 사용)
    const validation = validateInternalReview({ rating, comment })
    if (!validation.isValid) {
      setError(validation.error || '입력값이 올바르지 않습니다.')
      return
    }

    // API 호출
    setIsSubmitting(true)

    try {
      // Service Layer 사용
      const result = await submitInternalReview({
        report_id: reportId,
        rating,
        comment: comment.trim(),
        is_public: isPublic,
      })

      if (!result.success) {
        throw new Error(result.error || '리뷰 제출에 실패했습니다.')
      }

      // 성공 처리
      setSuccess(true)
      setComment('')
      setRating(5)
      toast.success('리뷰가 성공적으로 등록되었습니다!')

      // 부모 컴포넌트 콜백 호출
      if (onSuccess) {
        onSuccess()
      }
    } catch (err) {
      // 에러 처리
      const errorMessage =
        err instanceof Error ? err.message : '리뷰 제출에 실패했습니다. 잠시 후 다시 시도해주세요.'
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Cleanup: 성공 메시지 자동 숨김
  useEffect(() => {
    if (success) {
      const timeoutId = setTimeout(() => {
        setSuccess(false)
      }, 3000)

      return () => clearTimeout(timeoutId)
    }
  }, [success])

  return (
    <div className="relative">
      <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A572]/20 via-[#D4B896]/30 to-[#C5A572]/20 blur-xl rounded-3xl" />
      <div className="relative bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-6">
        <div className="h-[2px] absolute top-0 left-0 right-0 bg-gradient-to-r from-transparent via-[#C5A572] to-transparent rounded-t-2xl" />
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 제목 */}
        <div>
          <h3 className="text-xl font-bold text-[#F5EFE6] mb-2" style={{ fontFamily: "'Noto Serif KR', serif" }}>리뷰 작성</h3>
          <p className="text-sm text-[#9B9BAB]">
            보고서에 대한 솔직한 후기를 남겨주세요.
          </p>
        </div>

        {/* 별점 */}
        <div className="space-y-2">
          <Label className="text-base font-medium text-[#F5EFE6]">
            별점 <span className="text-[#D4B896]">*</span>
          </Label>
          <div className="flex items-center gap-3">
            <StarRating
              rating={rating}
              onRatingChange={setRating}
              size="lg"
            />
            <span className="text-lg font-semibold text-[#D4B896]">
              {rating}.0
            </span>
          </div>
        </div>

        {/* 리뷰 내용 */}
        <div className="space-y-2">
          <Label htmlFor="comment" className="text-base font-medium text-[#F5EFE6]">
            리뷰 내용 <span className="text-[#D4B896]">*</span>
          </Label>
          <Textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="보고서에 대한 후기를 자유롭게 작성해주세요. (최소 10자, 최대 500자)"
            className="min-h-[150px] resize-none bg-[#0F0F1A]/60 border-[#C5A572]/30 text-[#F5EFE6] placeholder:text-[#9B9BAB] focus:border-[#C5A572]"
            disabled={isSubmitting}
            maxLength={500}
          />
          <div className="flex justify-between text-xs text-[#9B9BAB]">
            <span>최소 10자 이상</span>
            <span>{comment.length} / 500자</span>
          </div>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <Alert variant="destructive" className="bg-red-500/10 border-red-500/30">
            <AlertDescription className="text-red-400">{error}</AlertDescription>
          </Alert>
        )}

        {/* 성공 메시지 */}
        {success && (
          <Alert className="bg-[#C5A572]/10 border-[#C5A572]/30">
            <AlertDescription className="text-[#D4B896]">
              리뷰가 성공적으로 등록되었습니다!
            </AlertDescription>
          </Alert>
        )}

        {/* 제출 버튼 */}
        <button
          type="submit"
          className="w-full btn-gold py-4 text-lg font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting || success}
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              제출 중...
            </span>
          ) : success ? (
            <span className="flex items-center justify-center gap-2">
              <span>&#10003;</span>
              제출 완료
            </span>
          ) : (
            '리뷰 제출하기'
          )}
        </button>

        {/* 안내 사항 */}
        <div className="bg-[#0F0F1A]/60 border border-[#C5A572]/20 rounded-xl p-4 text-sm">
          <p className="font-medium text-[#D4B896] mb-2">안내사항</p>
          <ul className="space-y-1 text-[#9B9BAB] text-xs">
            <li>작성하신 리뷰는 서비스 개선에 활용됩니다</li>
            <li>부적절한 내용은 관리자에 의해 삭제될 수 있습니다</li>
            <li>리뷰 작성 시 포인트 혜택이 제공됩니다 (준비 중)</li>
          </ul>
        </div>
      </form>
      </div>
    </div>
  )
}
