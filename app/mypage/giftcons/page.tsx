/**
 * 기프티콘 내역 페이지
 *
 * /mypage/giftcons
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Gift,
  CheckCircle,
  XCircle,
  Clock,
  Phone,
  Calendar,
  Coins,
  AlertCircle,
  Sparkles,
  ShoppingBag,
} from 'lucide-react'
import { Badge } from '@/components/ui-base/badge'
import { Skeleton } from '@/components/ui-base/skeleton'
import { PageHeader } from '@/components/layout/PageHeader'
import type { MyGiftconsResponse, MyGiftiExchange } from '@/types/mypage'

// 상태별 표시 정보
const STATUS_DISPLAY: Record<MyGiftiExchange['status'], { label: string; color: string; bgColor: string; icon: React.ComponentType<any> }> = {
  pending: { label: '처리중', color: 'text-yellow-600', bgColor: 'bg-yellow-100', icon: Clock },
  completed: { label: '완료', color: 'text-green-600', bgColor: 'bg-green-100', icon: CheckCircle },
  failed: { label: '실패', color: 'text-red-600', bgColor: 'bg-red-100', icon: XCircle },
}

export default function MyGiftconsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<MyGiftconsResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchGiftcons = async () => {
      try {
        const res = await fetch('/api/mypage/giftcons')
        const json = await res.json()

        if (res.status === 401) {
          router.push('/?auth=true&redirect=/mypage/giftcons')
          return
        }

        if (!res.ok) {
          throw new Error(json.error || 'Failed to fetch giftcons')
        }

        setData(json)
      } catch (err) {
        console.error('Fetch giftcons error:', err)
        setError(err instanceof Error ? err.message : '기프티콘 내역을 불러오는데 실패했습니다')
      } finally {
        setLoading(false)
      }
    }

    fetchGiftcons()
  }, [router])

  // 로딩
  if (loading) {
    return (
      <div className="min-h-screen bg-[#000000] flex justify-center">
        <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] relative">
          <div className="absolute inset-0 stars-bg opacity-30" />
          <PageHeader />
          <div className="px-4 py-6 relative z-10 space-y-4">
            <Skeleton className="h-8 w-48 bg-[#1A1A2E]" />
            <Skeleton className="h-24 w-full bg-[#1A1A2E]" />
            <Skeleton className="h-24 w-full bg-[#1A1A2E]" />
          </div>
        </div>
      </div>
    )
  }

  // 에러
  if (error) {
    return (
      <div className="min-h-screen bg-[#000000] flex justify-center">
        <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] relative">
          <PageHeader />
          <div className="px-4 py-6 relative z-10">
            <div className="bg-[#1A1A2E] rounded-2xl border border-red-500/30 p-6 text-center">
              <XCircle className="size-12 text-red-500 mx-auto mb-4" />
              <p className="text-[#F5EFE6]">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-[#C5A572] text-[#1A1A2E] rounded-lg font-medium"
              >
                다시 시도
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const { exchanges, stats } = data || {
    exchanges: [],
    stats: { totalExchanges: 0, completedCount: 0, failedCount: 0, totalPointsUsed: 0 },
  }

  return (
    <div className="min-h-screen bg-[#000000] flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] relative">
        <div className="absolute inset-0 stars-bg opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />

        <PageHeader />

        <div className="px-4 py-6 relative z-10">
          {/* 헤더 */}
          <div className="mb-6">
            <Link
              href="/mypage"
              className="inline-flex items-center gap-2 text-[#9B9BAB] hover:text-[#F5EFE6] transition-colors mb-4"
            >
              <ArrowLeft className="size-4" />
              <span>마이페이지</span>
            </Link>
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-full bg-gradient-to-br from-[#C5A572] to-[#D4B896] flex items-center justify-center">
                <Gift className="size-5 text-[#1A1A2E]" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#F5EFE6] font-serif-heading">
                  기프티콘 내역
                </h1>
                <p className="text-sm text-[#9B9BAB]">
                  교환한 기프티콘 {stats.totalExchanges}개
                </p>
              </div>
            </div>
            <div className="mt-4 divider-gold" />
          </div>

          {/* 통계 카드 */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="size-5 text-green-500" />
                <span className="text-sm text-[#9B9BAB]">성공</span>
              </div>
              <p className="text-2xl font-bold text-[#F5EFE6]">{stats.completedCount}건</p>
            </div>
            <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Coins className="size-5 text-[#C5A572]" />
                <span className="text-sm text-[#9B9BAB]">사용 포인트</span>
              </div>
              <p className="text-2xl font-bold text-[#F5EFE6]">{stats.totalPointsUsed.toLocaleString()}P</p>
            </div>
          </div>

          {/* 안내 메시지 */}
          <div className="bg-[#1A1A2E]/50 rounded-xl border border-[#C5A572]/20 p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="size-5 text-[#C5A572] flex-shrink-0 mt-0.5" />
              <div className="text-sm text-[#9B9BAB]">
                <p className="font-medium text-[#F5EFE6] mb-1">기프티콘 수령 안내</p>
                <ul className="space-y-1 text-xs">
                  <li>- 기프티콘은 등록된 전화번호로 MMS/알림톡으로 발송됩니다</li>
                  <li>- 교환 후 1~5분 내 수신됩니다</li>
                  <li>- 미수신 시 스팸함을 확인해주세요</li>
                </ul>
              </div>
            </div>
          </div>

          {/* 교환 내역 목록 */}
          {exchanges.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="size-12 text-[#C5A572]/30 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-[#F5EFE6] mb-2">
                교환 내역이 없습니다
              </h3>
              <p className="text-sm text-[#9B9BAB] mb-4">
                포인트를 모아 기프티콘으로 교환해보세요
              </p>
              <Link
                href="/giftshop"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#C5A572]/10 border border-[#C5A572]/30 rounded-lg text-[#C5A572] text-sm hover:bg-[#C5A572]/20 transition-colors"
              >
                <Gift className="size-4" />
                기프티콘 둘러보기
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {exchanges.map((exchange) => (
                <GiftExchangeCard key={exchange.id} exchange={exchange} />
              ))}
            </div>
          )}

          {/* 기프티콘 교환 버튼 */}
          <div className="mt-6">
            <Link
              href="/giftshop"
              className="w-full btn-gold py-4 rounded-xl font-medium flex items-center justify-center gap-2"
            >
              <Gift className="size-5" />
              기프티콘 교환하기
            </Link>
          </div>

          {/* 하단 장식 */}
          <div className="mt-8 flex items-center justify-center gap-2">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
            <Sparkles className="size-3 text-[#C5A572]/30" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
          </div>
        </div>
      </div>
    </div>
  )
}

// 기프티콘 교환 카드
function GiftExchangeCard({ exchange }: { exchange: MyGiftiExchange }) {
  const statusDisplay = STATUS_DISPLAY[exchange.status]
  const StatusIcon = statusDisplay.icon

  // 전화번호 마스킹
  const maskedPhone = exchange.phoneNumber.replace(/(\d{3})(\d{4})(\d{4})/, '$1-****-$3')

  return (
    <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-4 hover:border-[#C5A572]/40 transition-all">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-lg bg-[#C5A572]/10 flex items-center justify-center">
            <Gift className="size-5 text-[#C5A572]" />
          </div>
          <div>
            <p className="text-sm font-medium text-[#F5EFE6]">{exchange.goodsName}</p>
            <p className="text-xs text-[#9B9BAB]">-{exchange.pointCost.toLocaleString()}P</p>
          </div>
        </div>
        <Badge className={`${statusDisplay.bgColor} ${statusDisplay.color} border-0 flex items-center gap-1`}>
          <StatusIcon className="size-3" />
          {statusDisplay.label}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="flex items-center gap-2 text-[#9B9BAB]">
          <Phone className="size-3" />
          <span>{maskedPhone}</span>
        </div>
        <div className="flex items-center gap-2 text-[#9B9BAB]">
          <Calendar className="size-3" />
          <span>{new Date(exchange.createdAt).toLocaleDateString('ko-KR')}</span>
        </div>
      </div>

      {exchange.status === 'completed' && exchange.completedAt && (
        <div className="mt-3 pt-3 border-t border-[#2D2D44]">
          <p className="text-xs text-green-500 flex items-center gap-1">
            <CheckCircle className="size-3" />
            {new Date(exchange.completedAt).toLocaleString('ko-KR')} 발송 완료
          </p>
        </div>
      )}

      {exchange.status === 'failed' && exchange.errorMessage && (
        <div className="mt-3 pt-3 border-t border-[#2D2D44]">
          <p className="text-xs text-red-500 flex items-center gap-1">
            <XCircle className="size-3" />
            실패 사유: {exchange.errorMessage}
          </p>
          <p className="text-xs text-[#9B9BAB] mt-1">
            포인트가 자동 환불되었습니다
          </p>
        </div>
      )}
    </div>
  )
}
