'use client'

import { Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { XCircle, TriangleAlert, RefreshCcw, Home, Star, Sparkles } from 'lucide-react'

function FailContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const code = searchParams.get('code')
  const message = searchParams.get('message')

  // 재시도를 위한 결제 정보
  const productId = searchParams.get('productId')
  const amount = searchParams.get('amount')
  const orderName = searchParams.get('orderName')

  // 결제 정보가 있으면 재시도 가능
  const canRetry = productId && amount && orderName

  const handleRetry = () => {
    if (canRetry) {
      const params = new URLSearchParams({
        productId,
        amount,
        orderName,
      })
      router.push(`/payment/checkout?${params.toString()}`)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A]">
      {/* 배경 효과 */}
      <div className="absolute inset-0 stars-bg opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/50 to-[#0F0F1A]" />

      <div className="w-full max-w-md relative z-10">
        <div className="relative">
          {/* 빨간 글로우 효과 */}
          <div className="absolute -inset-1 bg-gradient-to-r from-red-500/20 via-red-400/10 to-red-500/20 blur-xl rounded-3xl" />

          <div className="relative bg-[#1A1A2E] rounded-2xl border border-red-500/30 overflow-hidden">
            {/* 상단 라인 */}
            <div className="h-[2px] bg-gradient-to-r from-transparent via-red-500/60 to-transparent" />

            <div className="p-8 text-center">
              {/* 실패 아이콘 */}
              <div className="relative mb-6">
                <div className="size-20 mx-auto rounded-full bg-red-500/10 border-2 border-red-500/40 flex items-center justify-center animate-scale-up">
                  <XCircle className="size-10 text-red-400" />
                </div>
              </div>

              {/* 타이틀 */}
              <h2 className="text-2xl md:text-3xl font-bold text-[#F5EFE6] mb-2 font-serif-heading">
                결제 실패
              </h2>
              <p className="text-[#9B9BAB] mb-4">
                {message || '결제가 취소되었거나 오류가 발생했습니다'}
              </p>

              {/* 에러 코드 */}
              {code && (
                <div className="inline-flex items-center gap-2 bg-[#0F0F1A]/60 px-4 py-2 rounded-full text-xs text-[#9B9BAB] mb-6">
                  <TriangleAlert className="size-3" />
                  에러 코드: {code}
                </div>
              )}

              {/* 구분선 */}
              <div className="h-[1px] bg-gradient-to-r from-transparent via-[#C5A572]/30 to-transparent my-6" />

              {/* 안내 메시지 */}
              <div className="bg-[#0F0F1A]/60 rounded-xl p-4 mb-6 border border-[#C5A572]/20">
                <p className="text-sm text-[#9B9BAB]">
                  결제 중 문제가 발생했습니다.<br />
                  다시 시도하시거나 다른 결제 수단을 이용해주세요.
                </p>
              </div>

              {/* 버튼들 */}
              <div className="space-y-3">
                {canRetry && (
                  <button onClick={handleRetry} className="w-full btn-gold py-4 text-lg font-bold rounded-xl">
                    <span className="flex items-center justify-center gap-2">
                      <RefreshCcw className="size-5" />
                      다시 시도하기
                    </span>
                  </button>
                )}
                <button
                  onClick={() => router.push('/')}
                  className={`w-full py-4 text-lg font-medium rounded-xl ${canRetry ? 'btn-navy' : 'btn-gold'}`}
                >
                  <span className="flex items-center justify-center gap-2">
                    <Home className="size-5" />
                    홈으로 돌아가기
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 장식 */}
        <div className="mt-8 flex items-center justify-center gap-2">
          <div className="w-8 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
          <Star className="size-3 text-[#C5A572]/30" />
          <div className="w-8 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
        </div>

        {/* 고객 지원 안내 */}
        <p className="text-center text-xs text-[#9B9BAB] mt-6">
          문제가 계속되면 고객 지원에 문의해주세요
        </p>
      </div>
    </div>
  )
}

export default function PaymentFailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A]">
        <div className="absolute inset-0 stars-bg opacity-40" />
        <div className="w-full max-w-md relative z-10">
          <div className="bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-8 text-center">
            <Sparkles className="size-10 text-[#C5A572] animate-pulse mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#F5EFE6]">로딩 중...</h2>
          </div>
        </div>
      </div>
    }>
      <FailContent />
    </Suspense>
  )
}
