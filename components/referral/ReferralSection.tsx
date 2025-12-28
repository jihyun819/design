'use client'

/**
 * ReferralSection Component
 *
 * 마이페이지에서 사용하는 친구 초대 섹션
 * - 초대 코드 표시 및 복사
 * - 공유 버튼 (카카오톡, 링크 복사)
 * - 초대 통계
 */

import { useState, useEffect } from 'react'
import { Copy, Share2, Gift, Users, Check, MessageCircle } from 'lucide-react'
import { ReferralCodeResponse, ReferralStats } from '@/types/referral'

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

interface ReferralSectionProps {
  className?: string
}

const KAKAO_SDK_URL = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js'
const KAKAO_JS_KEY = process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY

export function ReferralSection({ className = '' }: ReferralSectionProps) {
  const [data, setData] = useState<ReferralCodeResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [isKakaoReady, setIsKakaoReady] = useState(false)

  useEffect(() => {
    fetchReferralCode()

    // 카카오 SDK 동적 로드 및 초기화
    const loadKakaoSDK = () => {
      // 이미 로드된 경우
      if (window.Kakao) {
        if (!window.Kakao.isInitialized() && KAKAO_JS_KEY) {
          window.Kakao.init(KAKAO_JS_KEY)
        }
        setIsKakaoReady(window.Kakao.isInitialized())
        return
      }

      // 스크립트 로드
      const script = document.createElement('script')
      script.src = KAKAO_SDK_URL
      script.async = true
      script.onload = () => {
        if (window.Kakao && !window.Kakao.isInitialized() && KAKAO_JS_KEY) {
          window.Kakao.init(KAKAO_JS_KEY)
          setIsKakaoReady(true)
          console.log('Kakao SDK initialized:', window.Kakao.isInitialized())
        }
      }
      script.onerror = () => {
        console.error('Failed to load Kakao SDK')
      }
      document.head.appendChild(script)
    }

    if (typeof window !== 'undefined') {
      loadKakaoSDK()
    }
  }, [])

  const fetchReferralCode = async () => {
    try {
      const res = await fetch('/api/referral/code')
      if (!res.ok) {
        throw new Error('초대 코드를 불러올 수 없습니다')
      }
      const json = await res.json()
      setData(json)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleCopyCode = async () => {
    if (!data) return

    try {
      await navigator.clipboard.writeText(data.shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (e) {
      // 폴백: 텍스트 선택
      const input = document.createElement('input')
      input.value = data.shareUrl
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleShare = async () => {
    if (!data) return

    const shareData = {
      title: '럭키베리 친구 초대',
      text: '친구 초대 링크로 가입하면 3,000원 할인!',
      url: data.shareUrl,
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (e) {
        // 사용자 취소
      }
    } else {
      handleCopyCode()
    }
  }

  const handleKakaoShare = () => {
    if (!data) return

    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://luckberry.kr'

    if (!isKakaoReady || !window.Kakao) {
      // 카카오 SDK가 없으면 링크 복사 후 안내
      handleCopyCode()
      alert('링크가 복사되었습니다. 카카오톡에서 직접 공유해주세요!')
      return
    }

    window.Kakao.Share.sendDefault({
      objectType: 'feed',
      content: {
        title: '🎁 럭키베리 친구 초대',
        description: '지금 가입하면 3,000원 즉시 할인! AI 사주로 2026년 신년운세를 확인해보세요.',
        imageUrl: `${baseUrl}/og-image.png`,
        link: {
          mobileWebUrl: data.shareUrl,
          webUrl: data.shareUrl,
        },
      },
      buttons: [
        {
          title: '3,000원 할인받기',
          link: {
            mobileWebUrl: data.shareUrl,
            webUrl: data.shareUrl,
          },
        },
      ],
    })
  }

  if (loading) {
    return (
      <div className={`bg-[#1A1A2E] rounded-xl p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-[#2A2A4A] rounded w-1/3 mb-4" />
          <div className="h-12 bg-[#2A2A4A] rounded mb-4" />
          <div className="h-4 bg-[#2A2A4A] rounded w-2/3" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`bg-[#1A1A2E] rounded-xl p-6 ${className}`}>
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className={`bg-[#1A1A2E] rounded-xl p-6 ${className}`}>
      {/* 헤더 */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-[#C5A572]/20 rounded-full flex items-center justify-center">
          <Gift className="w-5 h-5 text-[#C5A572]" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">친구 초대</h3>
          <p className="text-sm text-gray-400">친구가 첫 구매하면 3,000P 적립!</p>
        </div>
      </div>

      {/* 초대 코드 */}
      <div className="bg-[#0D0D1A] rounded-lg p-4 mb-4">
        <p className="text-xs text-gray-500 mb-2">내 초대 코드</p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-mono font-bold text-[#C5A572] tracking-wider">
            {data.code}
          </span>
          <button
            onClick={handleCopyCode}
            className="flex items-center gap-2 px-4 py-2 bg-[#C5A572] hover:bg-[#D4B483] text-[#0D0D1A] rounded-lg font-medium transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                복사됨
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                링크 복사
              </>
            )}
          </button>
        </div>
      </div>

      {/* 공유 버튼 */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <button
          onClick={handleKakaoShare}
          className="flex items-center justify-center gap-2 py-3 bg-[#FEE500] hover:bg-[#FDD835] rounded-lg text-[#3C1E1E] font-medium transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          카카오톡 공유
        </button>
        <button
          onClick={handleShare}
          className="flex items-center justify-center gap-2 py-3 border border-[#C5A572]/30 hover:bg-[#C5A572]/10 rounded-lg text-[#C5A572] transition-colors"
        >
          <Share2 className="w-4 h-4" />
          다른 앱 공유
        </button>
      </div>

      {/* 통계 */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          icon={<Users className="w-4 h-4" />}
          label="총 초대"
          value={data.stats.totalReferrals}
        />
        <StatCard
          icon={<Gift className="w-4 h-4" />}
          label="구매 완료"
          value={data.stats.completedReferrals}
        />
        <StatCard
          icon={<span className="text-sm">P</span>}
          label="적립 포인트"
          value={`${data.stats.totalPointsEarned.toLocaleString()}`}
        />
      </div>

      {/* 안내 */}
      <div className="mt-4 p-3 bg-[#0D0D1A] rounded-lg">
        <p className="text-xs text-gray-400 leading-relaxed">
          친구가 초대 링크로 가입하면 <span className="text-[#C5A572]">3,000원 할인</span>을 받고,
          친구가 첫 구매를 완료하면 나도 <span className="text-[#C5A572]">3,000P</span>를 받아요!
        </p>
      </div>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
}) {
  return (
    <div className="bg-[#0D0D1A] rounded-lg p-3 text-center">
      <div className="flex items-center justify-center text-[#C5A572] mb-1">
        {icon}
      </div>
      <p className="text-lg font-semibold text-white">{value}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  )
}
