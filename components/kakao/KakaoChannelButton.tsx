'use client'

import { useState } from 'react'
import { Check, MessageCircle, Bell, ExternalLink } from 'lucide-react'

// 카카오 채널 정보
const KAKAO_CHANNEL = {
  publicId: '_xmzxaxgn',
  friendUrl: 'https://pf.kakao.com/_xmzxaxgn/friend',
  chatUrl: 'https://pf.kakao.com/_xmzxaxgn/chat',
}

interface KakaoChannelButtonProps {
  variant?: 'default' | 'compact'
  showBenefits?: boolean
  onAddComplete?: () => void
}

/**
 * 카카오톡 채널 추가 버튼 컴포넌트
 *
 * 사용 예시:
 * <KakaoChannelButton showBenefits />
 */
export default function KakaoChannelButton({
  variant = 'default',
  showBenefits = true,
  onAddComplete,
}: KakaoChannelButtonProps) {
  const [isAdded, setIsAdded] = useState(false)

  const handleAddChannel = () => {
    // 새 창으로 카카오 채널 추가 페이지 열기
    const popup = window.open(
      KAKAO_CHANNEL.friendUrl,
      'kakao_channel',
      'width=480,height=700,scrollbars=yes'
    )

    // 팝업 닫힘 감지 (완벽하지 않지만 UX 개선용)
    if (popup) {
      const checkPopup = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkPopup)
          // 채널 추가 완료 가정 (실제로는 API로 확인 필요)
          setIsAdded(true)
          onAddComplete?.()
        }
      }, 500)

      // 30초 후 체크 중단
      setTimeout(() => clearInterval(checkPopup), 30000)
    }
  }

  if (variant === 'compact') {
    return (
      <button
        onClick={handleAddChannel}
        disabled={isAdded}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
          isAdded
            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
            : 'bg-[#FEE500] text-[#3C1E1E] hover:bg-[#FDD835]'
        }`}
      >
        {isAdded ? (
          <>
            <Check className="size-4" />
            추가 완료
          </>
        ) : (
          <>
            <MessageCircle className="size-4" />
            카카오톡 채널 추가
          </>
        )}
      </button>
    )
  }

  return (
    <div className="bg-[#0F0F1A]/60 rounded-xl p-4 border border-[#C5A572]/20">
      {/* 헤더 */}
      <div className="flex items-center gap-2 mb-3">
        <div className="size-8 rounded-full bg-[#FEE500] flex items-center justify-center">
          <MessageCircle className="size-4 text-[#3C1E1E]" />
        </div>
        <div>
          <p className="font-medium text-[#F5EFE6] text-sm">카카오톡으로 알림 받기</p>
          <p className="text-xs text-[#9B9BAB]">채널 추가하고 빠른 알림 받으세요</p>
        </div>
      </div>

      {/* 혜택 안내 */}
      {showBenefits && !isAdded && (
        <div className="mb-3 space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[#9B9BAB]">
            <Bell className="size-3 text-[#D4B896]" />
            <span>보고서 완료 시 카카오톡 알림</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#9B9BAB]">
            <Bell className="size-3 text-[#D4B896]" />
            <span>이벤트 및 할인 소식</span>
          </div>
        </div>
      )}

      {/* 버튼 */}
      <button
        onClick={handleAddChannel}
        disabled={isAdded}
        className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition-all ${
          isAdded
            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
            : 'bg-[#FEE500] text-[#3C1E1E] hover:bg-[#FDD835] active:scale-[0.98]'
        }`}
      >
        {isAdded ? (
          <>
            <Check className="size-4" />
            채널 추가 완료!
          </>
        ) : (
          <>
            <MessageCircle className="size-4" />
            카카오톡 채널 추가하기
            <ExternalLink className="size-3 opacity-60" />
          </>
        )}
      </button>

      {/* 추가 완료 메시지 */}
      {isAdded && (
        <p className="text-xs text-emerald-400 text-center mt-2">
          이제 카카오톡으로 알림을 받으실 수 있습니다 ✓
        </p>
      )}
    </div>
  )
}
