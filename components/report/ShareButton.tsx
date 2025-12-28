'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui-base/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui-base/dialog'
import { Input } from '@/components/ui-base/input'
import { Share2, Copy, Check, MessageCircle, Smartphone, ExternalLink } from 'lucide-react'

interface ShareButtonProps {
  reportId: string
  title?: string
}

// 카카오 SDK 타입
declare global {
  interface Window {
    Kakao?: {
      init: (key: string) => void
      isInitialized: () => boolean
      Share: {
        sendDefault: (options: {
          objectType: string
          content: {
            title: string
            description: string
            imageUrl: string
            link: {
              mobileWebUrl: string
              webUrl: string
            }
          }
          buttons?: Array<{
            title: string
            link: {
              mobileWebUrl: string
              webUrl: string
            }
          }>
        }) => void
      }
    }
  }
}

export default function ShareButton({ reportId, title = '사주 보고서' }: ShareButtonProps) {
  const [copied, setCopied] = useState(false)
  const [isKakaoReady, setIsKakaoReady] = useState(false)
  const [canShare, setCanShare] = useState(false)

  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/report/share/${reportId}`
    : ''

  // 카카오 SDK 초기화 체크 (layout.tsx에서 이미 초기화됨)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.Kakao) {
      setIsKakaoReady(window.Kakao.isInitialized())
    }

    // Web Share API 지원 체크
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      setCanShare(true)
    }
  }, [])

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleKakaoShare = () => {
    if (!isKakaoReady || !window.Kakao) {
      // 카카오 SDK가 없으면 카카오톡 공유 URL로 이동
      const kakaoShareUrl = `https://story.kakao.com/share?url=${encodeURIComponent(shareUrl)}`
      window.open(kakaoShareUrl, '_blank', 'noopener,noreferrer')
      return
    }

    window.Kakao.Share.sendDefault({
      objectType: 'feed',
      content: {
        title: title,
        description: '럭키베리에서 나만의 사주 보고서를 확인해보세요!',
        imageUrl: `${window.location.origin}/og-image.png`,
        link: {
          mobileWebUrl: shareUrl,
          webUrl: shareUrl,
        },
      },
      buttons: [
        {
          title: '보고서 보기',
          link: {
            mobileWebUrl: shareUrl,
            webUrl: shareUrl,
          },
        },
      ],
    })
  }

  const handleSmsShare = () => {
    const smsBody = `${title}를 확인해보세요: ${shareUrl}`
    window.location.href = `sms:?body=${encodeURIComponent(smsBody)}`
  }

  const handleNativeShare = async () => {
    if (!canShare) return

    try {
      await navigator.share({
        title: title,
        text: '럭키베리에서 나만의 사주 보고서를 확인해보세요!',
        url: shareUrl,
      })
    } catch (err) {
      // 사용자가 공유를 취소한 경우 무시
      if ((err as Error).name !== 'AbortError') {
        console.error('Share failed:', err)
      }
    }
  }

  return (
    <Dialog>
      <DialogTrigger className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-[#C5A572]/30 bg-[#1A1A2E] text-[#F5EFE6] text-sm font-medium hover:bg-[#252540] hover:border-[#C5A572]/50 focus:outline-none focus:ring-2 focus:ring-[#C5A572] focus:ring-offset-2 focus:ring-offset-[#0F0F1A] transition-colors">
        <Share2 className="w-4 h-4" />
        공유하기
      </DialogTrigger>

      <DialogContent variant="dark" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[#F5EFE6]">보고서 공유</DialogTitle>
          <DialogDescription className="text-[#9B9BAB]">
            보고서를 다른 사람과 공유할 수 있습니다.
          </DialogDescription>
        </DialogHeader>

        {/* 링크 복사 */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Input
              readOnly
              value={shareUrl}
              variant="dark"
              className="flex-1"
            />
            <Button
              type="button"
              size="sm"
              onClick={handleCopyLink}
              className="shrink-0 gap-1 bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#0D0D1A] hover:opacity-90"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? '복사됨' : '복사'}
            </Button>
          </div>

          {/* 공유 버튼들 */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleKakaoShare}
              className="gap-2 border-[#C5A572]/30 text-[#9B9BAB] hover:text-[#F5EFE6] hover:bg-[#252540]"
            >
              <MessageCircle className="w-4 h-4" />
              카카오톡
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleSmsShare}
              className="gap-2 border-[#C5A572]/30 text-[#9B9BAB] hover:text-[#F5EFE6] hover:bg-[#252540]"
            >
              <Smartphone className="w-4 h-4" />
              SMS
            </Button>
          </div>

          {/* 모바일에서 네이티브 공유 버튼 */}
          {canShare && (
            <Button
              type="button"
              variant="outline"
              onClick={handleNativeShare}
              className="w-full gap-2 border-[#C5A572]/30 text-[#9B9BAB] hover:text-[#F5EFE6] hover:bg-[#252540]"
            >
              <ExternalLink className="w-4 h-4" />
              다른 앱으로 공유
            </Button>
          )}

          {/* 안내 메시지 */}
          <div className="bg-[#C5A572]/10 border border-[#C5A572]/20 rounded-lg p-3 text-sm">
            <p className="text-[#D4B896]">
              <span className="font-medium">ℹ️ 공유 안내</span>
            </p>
            <ul className="mt-2 space-y-1 text-[#9B9BAB] text-xs">
              <li>• 공유 링크는 열람 기간 내에만 유효합니다</li>
              <li>• 민감한 개인정보가 포함될 수 있으니 주의하세요</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
