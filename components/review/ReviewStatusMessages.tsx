'use client'

import { memo } from 'react'
import { Alert, AlertDescription } from '@/components/ui-base/alert'
import type { VerificationStatus } from './reviewHelpers'

interface ReviewStatusMessagesProps {
  success: boolean
  verificationStatus: VerificationStatus | null
}

/**
 * 리뷰 제출 상태별 메시지 컴포넌트
 * 제출 성공 후 검증 상태에 따른 안내 메시지를 표시합니다.
 */
export const ReviewStatusMessages = memo(function ReviewStatusMessages({
  success,
  verificationStatus
}: ReviewStatusMessagesProps) {
  if (!success) {
    return null
  }

  if (verificationStatus === 'verified') {
    return (
      <Alert className="bg-green-500/10 border-green-500/30">
        <AlertDescription className="text-green-400 space-y-1">
          <p className="font-semibold flex items-center gap-2">
            <span className="text-lg">&#10003;</span>
            블로그 글이 확인되었습니다!
          </p>
          <p className="text-sm text-green-300/80">관리자 승인 후 캐시백을 지급해드립니다. (1-3일 소요)</p>
        </AlertDescription>
      </Alert>
    )
  }

  if (verificationStatus === 'manual_review') {
    return (
      <Alert className="bg-yellow-500/10 border-yellow-500/30">
        <AlertDescription className="text-yellow-400 space-y-1">
          <p className="font-semibold flex items-center gap-2">
            <span className="text-lg">&#9888;</span>
            추가 검토가 필요합니다
          </p>
          <p className="text-sm text-yellow-300/80">관리자가 블로그 글을 직접 확인 후 연락드리겠습니다.</p>
        </AlertDescription>
      </Alert>
    )
  }

  if (verificationStatus === 'pending_verification') {
    return (
      <Alert className="bg-[#C5A572]/10 border-[#C5A572]/30">
        <AlertDescription className="text-[#D4B896] space-y-1">
          <p className="font-semibold flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            블로그 글 확인 중...
          </p>
          <p className="text-sm text-[#9B9BAB]">잠시 후 결과가 업데이트됩니다. 마이페이지에서 확인하실 수 있습니다.</p>
        </AlertDescription>
      </Alert>
    )
  }

  // verificationStatus가 null인 경우 (일반 제출)
  return (
    <Alert className="bg-[#C5A572]/10 border-[#C5A572]/30">
      <AlertDescription className="text-[#D4B896] space-y-1">
        <p className="font-semibold">리뷰 URL이 성공적으로 제출되었습니다!</p>
        <p className="text-sm text-[#9B9BAB]">관리자 검토 후 캐시백을 지급해드립니다. (1-3일 소요)</p>
      </AlertDescription>
    </Alert>
  )
})

ReviewStatusMessages.displayName = 'ReviewStatusMessages'
