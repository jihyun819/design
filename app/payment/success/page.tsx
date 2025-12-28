'use client'

import { useEffect, useState, useRef, Suspense } from 'react'
import { Sparkles, AlertCircle, CheckCircle, ArrowRight, Star } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'

import KakaoChannelButton from '@/components/kakao/KakaoChannelButton'

function SuccessContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'confirming' | 'success' | 'error'>('confirming')
  const [error, setError] = useState<string | null>(null)
  const isConfirmingRef = useRef(false) // 중복 호출 방지

  const orderId = searchParams.get('orderId')
  const paymentKey = searchParams.get('paymentKey')
  const amount = searchParams.get('amount')

  useEffect(() => {
    if (!orderId || !paymentKey || !amount) {
      setStatus('error')
      setError('결제 정보가 올바르지 않습니다.')
      return
    }

    // 이미 승인 진행 중이면 중복 호출 방지
    if (isConfirmingRef.current) {
      return
    }
    isConfirmingRef.current = true

    const confirmPayment = async () => {
      try {
        const response = await fetch('/api/payment/confirm', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderId,
            paymentKey,
            amount: parseInt(amount),
          }),
        })

        const data = await response.json()

        if (!response.ok || !data.success) {
          // 이미 완료된 결제는 성공으로 처리
          if (data.error === 'Payment already completed') {
            setStatus('success')
            return
          }
          throw new Error(data.message || '결제 승인에 실패했습니다.')
        }

        setStatus('success')

        // 자동 이동 비활성화 - 사용자가 직접 버튼 클릭하도록 유도
        // (카카오 채널 추가 기회 제공)
      } catch (err) {
        console.error('Payment confirmation error:', err)
        setStatus('error')
        setError(err instanceof Error ? err.message : '결제 승인 중 오류가 발생했습니다.')
        isConfirmingRef.current = false // 에러 시 재시도 가능하도록
      }
    }

    confirmPayment()
  }, [orderId, paymentKey, amount, router])

  if (status === 'confirming') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A]">
        <div className="absolute inset-0 stars-bg opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/50 to-[#0F0F1A]" />

        <div className="w-full max-w-md relative z-10">
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A572]/20 via-[#D4B896]/30 to-[#C5A572]/20 blur-xl rounded-3xl" />

            <div className="relative bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-8 text-center">
              <div className="h-[2px] absolute top-0 left-0 right-0 bg-gradient-to-r from-transparent via-[#C5A572] to-transparent" />

              <div className="relative mb-6">
                <Sparkles className="size-16 text-[#C5A572] mx-auto animate-pulse" />
                <div className="absolute inset-0 blur-xl bg-[#C5A572]/30 animate-pulse" />
              </div>

              <h2 className="text-xl font-bold text-[#F5EFE6] mb-2 font-serif-heading">
                결제 승인 중...
              </h2>
              <p className="text-[#9B9BAB]">잠시만 기다려주세요</p>

              {/* 로딩 바 */}
              <div className="mt-6 h-1 bg-[#2D2D44] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#C5A572] to-[#D4B896] animate-pulse" style={{ width: '60%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A]">
        <div className="absolute inset-0 stars-bg opacity-40" />

        <div className="w-full max-w-md relative z-10">
          <div className="bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-8 text-center">
            <div className="size-16 mx-auto mb-6 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center">
              <AlertCircle className="size-8 text-red-400" />
            </div>
            <h2 className="text-xl font-bold text-[#F5EFE6] mb-2 font-serif-heading">
              결제 실패
            </h2>
            <p className="text-[#9B9BAB] mb-6">{error}</p>
            <button onClick={() => router.push('/')} className="w-full btn-navy">
              홈으로 돌아가기
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A]">
      {/* 배경 효과 */}
      <div className="absolute inset-0 stars-bg opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/50 to-[#0F0F1A]" />

      <div className="w-full max-w-md relative z-10">
        <div className="relative">
          {/* 글로우 효과 */}
          <div className="absolute -inset-2 bg-gradient-to-r from-[#C5A572]/30 via-[#D4B896]/40 to-[#C5A572]/30 blur-2xl rounded-3xl animate-pulse" />

          <div className="relative bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/40 overflow-hidden">
            {/* 상단 금빛 라인 */}
            <div className="h-[3px] bg-gradient-to-r from-[#C5A572] via-[#D4B896] to-[#C5A572]" />

            <div className="p-8 text-center">
              {/* 성공 아이콘 */}
              <div className="relative mb-6">
                <div className="size-20 mx-auto rounded-full bg-gradient-to-br from-[#C5A572]/20 to-[#D4B896]/30 border-2 border-[#C5A572] flex items-center justify-center animate-scale-up">
                  <CheckCircle className="size-10 text-[#D4B896]" />
                </div>
                <div className="absolute inset-0 blur-xl bg-[#C5A572]/30" />
              </div>

              {/* 타이틀 */}
              <h2 className="text-2xl md:text-3xl font-bold text-[#F5EFE6] mb-2 animate-float-up font-serif-heading">
                결제 완료!
              </h2>
              <p className="text-[#9B9BAB] mb-6 animate-float-up stagger-1">
                결제가 정상적으로 완료되었습니다
              </p>

              {/* 구분선 */}
              <div className="divider-gold my-6" />

              {/* 카카오 채널 추가 섹션 */}
              <div className="mb-6 animate-float-up stagger-2">
                <KakaoChannelButton showBenefits />
              </div>

              {/* 안내 메시지 */}
              <div className="bg-[#0F0F1A]/60 rounded-xl p-4 mb-6 border border-[#C5A572]/20 animate-float-up stagger-3">
                <p className="text-sm text-[#D4B896]">
                  다음 단계: 정보 입력
                </p>
                <p className="text-xs text-[#9B9BAB] mt-2">
                  사주 분석에 필요한 생년월일 정보를 입력해주세요
                </p>
              </div>

              {/* 버튼 */}
              <button
                onClick={() => router.push(`/form?orderId=${orderId}`)}
                className="w-full btn-gold py-4 text-lg font-bold rounded-xl animate-float-up stagger-4"
              >
                <span className="flex items-center justify-center gap-2">
                  정보 입력하러 가기
                  <ArrowRight className="size-5" />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* 하단 장식 */}
        <div className="mt-8 flex items-center justify-center gap-2">
          <div className="w-8 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]" />
          <Star className="size-4 text-[#C5A572] fill-[#C5A572]" />
          <div className="w-8 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]" />
        </div>
      </div>
    </div>
  )
}

export default function PaymentSuccessPage() {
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
      <SuccessContent />
    </Suspense>
  )
}
