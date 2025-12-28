'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui-base/card'
import { Button } from '@/components/ui-base/button'

interface SubmitSuccessModalProps {
  reportId?: string
  autoRedirect?: boolean
  redirectDelay?: number
}

export default function SubmitSuccessModal({
  reportId,
  autoRedirect = true,
  redirectDelay = 3000
}: SubmitSuccessModalProps) {
  const router = useRouter()

  // 자동 리다이렉트
  useEffect(() => {
    if (autoRedirect) {
      const timer = setTimeout(() => {
        router.push('/mypage')
      }, redirectDelay)
      return () => clearTimeout(timer)
    }
  }, [autoRedirect, redirectDelay, router])

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A]">
      <div className="absolute inset-0 stars-bg opacity-30" />
      <Card className="w-full max-w-md p-8 text-center bg-[#1A1A2E] border-[#C5A572]/30 relative z-10">
        {/* 성공 아이콘 */}
        <div className="mb-6">
          <div className="w-20 h-20 bg-[#C5A572]/20 border-2 border-[#C5A572] rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-12 h-12 text-[#D4B896]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>

        {/* 제목 */}
        <h2 className="text-2xl font-bold mb-3 text-[#F5EFE6] font-serif-heading">
          제출 완료!
        </h2>

        {/* 메시지 */}
        <div className="mb-6 space-y-2">
          <p className="text-[#F5EFE6]">
            정보가 정상적으로 제출되었습니다.
          </p>
          <p className="text-sm text-[#9B9BAB]">
            보고서 생성이 시작되었습니다.
          </p>
        </div>

        {/* 안내 사항 */}
        <div className="bg-[#0F0F1A]/60 border border-[#C5A572]/30 rounded-lg p-4 mb-6 text-left">
          <div className="flex items-start gap-3">
            <div className="text-[#C5A572] text-xl flex-shrink-0">📱</div>
            <div className="space-y-1 text-sm">
              <p className="font-medium text-[#D4B896]">알림 안내</p>
              <ul className="text-[#9B9BAB] space-y-1">
                <li>• 보고서 생성까지 약 5분 소요</li>
                <li>• 완료 시 SMS로 알림 발송</li>
                <li>• 마이페이지에서 확인 가능</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 자동 이동 안내 */}
        {autoRedirect && (
          <p className="text-sm text-[#9B9BAB] mb-4">
            {redirectDelay / 1000}초 후 마이페이지로 이동합니다...
          </p>
        )}

        {/* 버튼 */}
        <div className="flex gap-3">
          <Button
            onClick={() => router.push('/mypage')}
            className="flex-1"
            size="lg"
          >
            마이페이지로 이동
          </Button>
          <Button
            onClick={() => router.push('/')}
            variant="outline"
            className="flex-1"
            size="lg"
          >
            홈으로
          </Button>
        </div>
      </Card>
    </div>
  )
}
