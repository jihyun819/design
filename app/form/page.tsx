'use client'

import { Suspense } from 'react'
import { Check } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import UserInfoForm from '@/components/form/UserInfoForm'
import { useFormFlow, useFormSubmission } from '@/hooks/form'

// ============================================================================
// StepIndicator Component
// ============================================================================

/**
 * 단계 표시기 컴포넌트
 * 결제 -> 정보입력 -> 완료
 */
function StepIndicator({ currentStep }: { currentStep: 1 | 2 | 3 }) {
  const steps = [
    { number: 1, label: '결제' },
    { number: 2, label: '정보 입력' },
    { number: 3, label: '완료' },
  ]

  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {steps.map((step, index) => {
        const isCompleted = step.number < currentStep
        const isCurrent = step.number === currentStep

        return (
          <div key={step.number} className="flex items-center">
            {/* 단계 원형 + 라벨 */}
            <div className="flex items-center gap-2">
              <div
                className={`size-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  isCompleted
                    ? 'bg-[#C5A572] text-[#1A1A2E]'
                    : isCurrent
                    ? 'bg-[#C5A572] text-[#1A1A2E]'
                    : 'bg-[#2D2D44] text-[#9B9BAB]'
                }`}
              >
                {isCompleted ? <Check className="size-4" /> : step.number}
              </div>
              <span
                className={`text-sm transition-all ${
                  isCompleted || isCurrent
                    ? 'text-[#F5EFE6] font-medium'
                    : 'text-[#9B9BAB]'
                }`}
              >
                {step.label}
              </span>
            </div>

            {/* 연결선 (마지막 단계 제외) */}
            {index < steps.length - 1 && (
              <div
                className={`w-8 h-[2px] mx-2 transition-all ${
                  step.number < currentStep ? 'bg-[#C5A572]' : 'bg-[#2D2D44]'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ============================================================================
// Loading Screen Component
// ============================================================================

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A]">
      <div className="absolute inset-0 stars-bg opacity-40" />
      <div className="w-full max-w-md relative z-10">
        <div className="relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A572]/20 via-[#D4B896]/30 to-[#C5A572]/20 blur-xl rounded-3xl" />
          <div className="relative bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-8 text-center">
            <div className="h-[2px] absolute top-0 left-0 right-0 bg-gradient-to-r from-transparent via-[#C5A572] to-transparent rounded-t-2xl" />
            <div className="relative mb-4">
              <div className="size-12 mx-auto rounded-full bg-[#C5A572]/10 border border-[#C5A572]/30 flex items-center justify-center">
                <div className="animate-spin text-2xl">&#9696;</div>
              </div>
            </div>
            <h2 className="text-xl font-bold text-[#F5EFE6] mb-2 font-serif-heading">확인 중...</h2>
            <p className="text-[#9B9BAB]">잠시만 기다려주세요.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Error Screen Component
// ============================================================================

function ErrorScreen({ error }: { error: string }) {
  const router = useRouter()

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A]">
      <div className="absolute inset-0 stars-bg opacity-40" />
      <div className="w-full max-w-md relative z-10">
        <div className="bg-[#1A1A2E] rounded-2xl border border-red-500/30 p-8 text-center">
          <div className="size-16 mx-auto mb-6 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
            <span className="text-red-400 text-2xl">!</span>
          </div>
          <h2 className="text-xl font-bold text-[#F5EFE6] mb-2 font-serif-heading">오류</h2>
          <p className="text-[#9B9BAB] mb-6">{error}</p>
          <div className="flex gap-3">
            <button onClick={() => router.push('/')} className="flex-1 btn-gold py-3 rounded-xl font-medium">
              홈으로
            </button>
            <button onClick={() => router.push('/mypage')} className="flex-1 btn-navy py-3 rounded-xl font-medium">
              마이페이지
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Success Modal Component
// ============================================================================

function SuccessModal() {
  const router = useRouter()

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A]">
      <div className="absolute inset-0 stars-bg opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/50 to-[#0F0F1A]" />
      <div className="w-full max-w-md relative z-10">
        {/* 완료 단계 표시 */}
        <StepIndicator currentStep={3} />
        <div className="relative">
          <div className="absolute -inset-2 bg-gradient-to-r from-[#C5A572]/30 via-[#D4B896]/40 to-[#C5A572]/30 blur-2xl rounded-3xl animate-pulse" />
          <div className="relative bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/40 overflow-hidden">
            <div className="h-[3px] bg-gradient-to-r from-[#C5A572] via-[#D4B896] to-[#C5A572]" />
            <div className="p-8 text-center">
              <div className="size-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#C5A572]/20 to-[#D4B896]/30 border-2 border-[#C5A572] flex items-center justify-center animate-scale-up">
                <span className="text-[#D4B896] text-3xl">&#10003;</span>
              </div>
              <h2 className="text-2xl font-bold text-[#F5EFE6] mb-2 font-serif-heading">제출 완료!</h2>
              <p className="text-[#9B9BAB] mb-2">
                정보가 정상적으로 제출되었습니다.
              </p>
              <div className="divider-gold my-4" />
              <div className="bg-[#0F0F1A]/60 rounded-xl p-4 mb-6 border border-[#C5A572]/20">
                <p className="text-sm text-[#D4B896]">
                  보고서 생성 중입니다
                </p>
                <p className="text-xs text-[#9B9BAB] mt-2">
                  완료 시 SMS로 알려드립니다
                </p>
              </div>
              <p className="text-sm text-[#9B9BAB] mb-6">
                잠시 후 마이페이지로 이동합니다...
              </p>
              <button onClick={() => router.push('/mypage')} className="w-full btn-gold py-4 text-lg font-bold rounded-xl">
                바로 이동하기
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Form Content Component
// ============================================================================

function FormContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')

  // 폼 플로우 훅: 인증 + 결제 검증 + 질문 로드
  const {
    isLoading,
    isLoadingQuestions,
    error: flowError,
    questions,
  } = useFormFlow({ orderId })

  // 폼 제출 훅: 제출 + 성공 상태
  const {
    isSubmitting,
    showSuccessModal,
    error: submitError,
    handleSubmit,
  } = useFormSubmission({ orderId })

  // 에러 우선순위: flowError > submitError
  const error = flowError || submitError

  // 로딩 상태
  if (isLoading) {
    return <LoadingScreen />
  }

  // 에러 상태
  if (error) {
    return <ErrorScreen error={error} />
  }

  // 성공 모달
  if (showSuccessModal) {
    return <SuccessModal />
  }

  // 폼 입력 화면
  return (
    <div className="min-h-screen bg-[#0F0F1A] py-8 px-4 relative">
      <div className="absolute inset-0 stars-bg opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />
      <div className="relative z-10">
        {/* 단계 표시기 */}
        <div className="max-w-md mx-auto">
          <StepIndicator currentStep={2} />
        </div>
        <UserInfoForm
          orderId={orderId!}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          questions={questions}
          isLoadingQuestions={isLoadingQuestions}
        />
      </div>
    </div>
  )
}

// ============================================================================
// Page Component
// ============================================================================

export default function FormPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A]">
        <div className="absolute inset-0 stars-bg opacity-40" />
        <div className="w-full max-w-md relative z-10">
          <div className="bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-8 text-center">
            <div className="size-10 mx-auto mb-4 rounded-full bg-[#C5A572]/10 border border-[#C5A572]/30 flex items-center justify-center">
              <div className="animate-spin text-xl text-[#C5A572]">&#9696;</div>
            </div>
            <h2 className="text-xl font-bold text-[#F5EFE6] mb-2">로딩 중...</h2>
          </div>
        </div>
      </div>
    }>
      <FormContent />
    </Suspense>
  )
}