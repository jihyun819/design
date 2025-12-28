'use client'

import { useState, useEffect } from 'react'
import { HelpCircle } from 'lucide-react'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { Alert, AlertDescription } from '@/components/ui-base/alert'
import { toast } from 'sonner'
import { submitExternalReview } from '@/lib/services/reviewService'
import { validateExternalReview } from '@/lib/validations/reviewValidation'
import ChecklistResultDisplay, {
  type ChecklistResult,
} from '@/components/ChecklistResultDisplay'

// 분할된 컴포넌트 및 헬퍼 import
import { ExistingReviewCard } from './ExistingReviewCard'
import { KeywordRulesGuide } from './KeywordRulesGuide'
import { ReviewStatusMessages } from './ReviewStatusMessages'
import { VerificationStatus as VerificationStatusBadge } from './VerificationStatus'
import { ReviewGuideModal, type TierInfo } from './ReviewGuideModal'
import type {
  VerificationStatus,
  KeywordRule,
  ExternalReview,
  ExternalReviewFormProps
} from './reviewHelpers'

// 기본 등급 정보 (SEO 규칙 기반)
const DEFAULT_TIERS: TierInfo[] = [
  {
    id: 'tier_a',
    name: 'A등급',
    min_score: 80,
    points: 5000,
    description: '필수 키워드 + SEO 최적화 (제목 구조, 이미지 alt, 본문 2000자 이상)',
  },
  {
    id: 'tier_b',
    name: 'B등급',
    min_score: 60,
    points: 3000,
    description: '필수 키워드 + 권장 키워드 + 기본 구조 충족',
  },
  {
    id: 'tier_c',
    name: 'C등급',
    min_score: 40,
    points: 1000,
    description: '필수 키워드만 포함 (기본 조건)',
  },
]

export default function ExternalReviewForm({
  reportId,
  onSuccess
}: ExternalReviewFormProps) {
  const [blogUrl, setBlogUrl] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus | null>(null)
  const [checklistResult, setChecklistResult] = useState<ChecklistResult | null>(null)
  const [keywordRules, setKeywordRules] = useState<KeywordRule[]>([])
  const [rulesLoading, setRulesLoading] = useState(true)
  const [existingReviews, setExistingReviews] = useState<ExternalReview[]>([])
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false)
  const [hasConfirmedGuide, setHasConfirmedGuide] = useState(false)

  // 키워드 규칙 로드
  useEffect(() => {
    const fetchKeywordRules = async () => {
      try {
        const response = await fetch('/api/review-keyword-rules')
        if (response.ok) {
          const data = await response.json()
          setKeywordRules(data.rules || [])
        }
      } catch (err) {
        console.error('Failed to fetch keyword rules:', err)
      } finally {
        setRulesLoading(false)
      }
    }

    fetchKeywordRules()
  }, [])

  // 제출된 외부 리뷰 조회
  useEffect(() => {
    const fetchExistingReviews = async () => {
      try {
        const response = await fetch('/api/external-reviews')
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            setExistingReviews(data.external_reviews || [])
          }
        }
      } catch (err) {
        console.error('Failed to fetch existing reviews:', err)
      } finally {
        setReviewsLoading(false)
      }
    }

    fetchExistingReviews()
  }, [success]) // success가 변경되면 다시 조회 (새로 제출 후)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // 검증 (Validation Layer 사용)
    const validation = validateExternalReview({ blog_url: blogUrl })
    if (!validation.isValid) {
      setError(validation.error || '입력값이 올바르지 않습니다.')
      return
    }

    // API 호출
    setIsSubmitting(true)

    try {
      // Service Layer 사용
      const result = await submitExternalReview({
        report_id: reportId || undefined,  // reportId 없으면 undefined
        blog_url: blogUrl.trim(),
      })

      if (!result.success) {
        throw new Error(result.error || '외부 리뷰 제출에 실패했습니다.')
      }

      // 검증 상태 및 체크리스트 결과 저장 (API 응답에서 가져옴)
      const apiResponse = result.data as {
        verification_status?: VerificationStatus
        checklist_result?: ChecklistResult
      }

      if (apiResponse.verification_status) {
        setVerificationStatus(apiResponse.verification_status)
      }

      if (apiResponse.checklist_result) {
        setChecklistResult(apiResponse.checklist_result)
      }

      // 성공 처리
      setSuccess(true)
      setBlogUrl('')

      // 상태별 토스트 메시지
      if (apiResponse.verification_status === 'verified') {
        toast.success('블로그 글이 확인되었습니다! 관리자 승인 후 포인트가 지급됩니다.')
      } else if (apiResponse.verification_status === 'manual_review') {
        toast.info('추가 검토가 필요합니다. 관리자가 확인 후 연락드리겠습니다.')
      } else {
        toast.success('리뷰가 제출되었습니다. 블로그 글 확인 중입니다.')
      }

      // 부모 컴포넌트 콜백 호출
      if (onSuccess) {
        onSuccess()
      }
    } catch (err) {
      // 에러 처리
      const errorMessage =
        err instanceof Error ? err.message : '외부 리뷰 제출에 실패했습니다. 잠시 후 다시 시도해주세요.'
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  // reportId에 대해 이미 제출된 리뷰 찾기
  const existingReviewForReport = existingReviews.find(
    (review) => review.report_id === reportId
  )

  // 로딩 중
  if (reviewsLoading) {
    return (
      <div className="relative">
        <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A572]/20 via-[#D4B896]/30 to-[#C5A572]/20 blur-xl rounded-3xl" />
        <div className="relative bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-6">
          <div className="h-[2px] absolute top-0 left-0 right-0 bg-gradient-to-r from-transparent via-[#C5A572] to-transparent rounded-t-2xl" />
          <div className="flex items-center justify-center py-12">
            <svg className="animate-spin h-8 w-8 text-[#C5A572]" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span className="ml-3 text-[#F5EFE6]">로딩 중...</span>
          </div>
        </div>
      </div>
    )
  }

  // 이미 제출된 리뷰가 있는 경우
  if (existingReviewForReport) {
    return <ExistingReviewCard review={existingReviewForReport} />
  }

  // 제출 폼 표시
  return (
    <div className="relative">
      <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A572]/20 via-[#D4B896]/30 to-[#C5A572]/20 blur-xl rounded-3xl" />
      <div className="relative bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-6">
        <div className="h-[2px] absolute top-0 left-0 right-0 bg-gradient-to-r from-transparent via-[#C5A572] to-transparent rounded-t-2xl" />
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 제목 */}
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xl font-bold text-[#F5EFE6] mb-2" style={{ fontFamily: "'Noto Serif KR', serif" }}>블로그 리뷰 등록</h3>
              <p className="text-sm text-[#9B9BAB]">
                블로그에 작성한 리뷰 URL을 제출하고 포인트를 받으세요!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsGuideModalOpen(true)}
              className="flex items-center gap-1 text-xs text-[#C5A572] hover:text-[#D4B896] transition-colors px-2 py-1 rounded-lg hover:bg-[#C5A572]/10"
              aria-label="가이드 보기"
            >
              <HelpCircle className="size-4" />
              <span>가이드</span>
            </button>
          </div>

          {/* 포인트 안내 */}
          <div className="bg-gradient-to-r from-[#C5A572]/10 to-[#D4B896]/10 border border-[#C5A572]/30 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#C5A572]/20 flex items-center justify-center text-xl">🪙</div>
              <div>
                <p className="font-semibold text-[#D4B896] mb-1">
                  포인트 혜택
                </p>
                <p className="text-sm text-[#9B9BAB]">
                  승인된 리뷰에 대해 <strong className="text-[#D4B896]">최대 5,000 포인트</strong>를 드립니다!
                </p>
              </div>
            </div>
          </div>

          {/* 키워드 규칙 안내 - 가이드 확인 전/후 분기 */}
          {!hasConfirmedGuide ? (
            <div className="bg-[#0F0F1A]/80 border border-[#C5A572]/20 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="size-5 text-[#C5A572]" />
                <p className="font-semibold text-[#F5EFE6]">리뷰 작성 필수 조건</p>
              </div>
              <p className="text-sm text-[#9B9BAB]">
                블로그 리뷰 작성 시 포인트 지급 조건을 확인해주세요.
              </p>
              <button
                type="button"
                onClick={() => setIsGuideModalOpen(true)}
                className="w-full py-3 rounded-xl font-medium bg-[#C5A572]/20 hover:bg-[#C5A572]/30 border border-[#C5A572]/30 text-[#D4B896] transition-colors flex items-center justify-center gap-2"
              >
                <HelpCircle className="size-4" />
                가이드 확인하기
              </button>
            </div>
          ) : (
            <div className="bg-green-500/5 border border-green-500/30 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-green-400 text-lg">✓</span>
                  <p className="font-medium text-green-400">가이드 확인 완료</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsGuideModalOpen(true)}
                  className="text-xs text-[#9B9BAB] hover:text-[#D4B896] underline"
                >
                  다시 보기
                </button>
              </div>
            </div>
          )}

          {/* URL 입력 */}
          <div className="space-y-2">
            <Label htmlFor="blogUrl" variant="dark" className="text-base font-medium">
              블로그 리뷰 URL <span className="text-[#D4B896]">*</span>
            </Label>
            <Input
              id="blogUrl"
              type="url"
              variant="dark"
              value={blogUrl}
              onChange={(e) => setBlogUrl(e.target.value)}
              placeholder="https://blog.naver.com/..."
              disabled={isSubmitting}
            />
            <p className="text-xs text-[#9B9BAB]">
              네이버 블로그, 티스토리, 브런치, Velog, Medium 지원
            </p>
          </div>

          {/* 에러 메시지 */}
          {error && (
            <Alert variant="destructive" className="bg-red-500/10 border-red-500/30">
              <AlertDescription className="text-red-400">{error}</AlertDescription>
            </Alert>
          )}

          {/* 성공 메시지 - 검증 상태별 */}
          <ReviewStatusMessages
            success={success}
            verificationStatus={verificationStatus}
          />

          {/* 검증 상태 배지 (성공 시) */}
          {success && verificationStatus && (
            <div className="flex justify-center">
              <VerificationStatusBadge
                status={verificationStatus === 'verified' ? 'verified' : verificationStatus === 'manual_review' ? 'manual_review' : 'pending_verification'}
                showDescription
                estimatedTime="보통 10초 이내"
                size="lg"
              />
            </div>
          )}

          {/* 체크리스트 결과 표시 */}
          {success && checklistResult && (
            <ChecklistResultDisplay result={checklistResult} className="mt-6" />
          )}

          {/* 제출 버튼 */}
          <button
            type="submit"
            className="w-full btn-gold py-4 text-lg font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isSubmitting || success || !hasConfirmedGuide}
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
            ) : !hasConfirmedGuide ? (
              <span className="flex items-center justify-center gap-2">
                <HelpCircle className="size-5" />
                먼저 가이드를 확인해주세요
              </span>
            ) : (
              '제출하기'
            )}
          </button>

        </form>

        {/* 리뷰 작성 가이드 모달 */}
        <ReviewGuideModal
          isOpen={isGuideModalOpen}
          onClose={() => setIsGuideModalOpen(false)}
          onConfirm={() => setHasConfirmedGuide(true)}
          keywordRules={keywordRules.map((rule) => ({
            id: rule.id,
            name: rule.description || '키워드 규칙',
            target: rule.target,
            condition: rule.condition,
            keywords: rule.keywords,
            description: rule.description,
          }))}
          tiers={DEFAULT_TIERS}
          loading={rulesLoading}
        />
      </div>
    </div>
  )
}
