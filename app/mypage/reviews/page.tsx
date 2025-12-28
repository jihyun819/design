/**
 * 내 리뷰 페이지
 *
 * /mypage/reviews - 보고서별 리뷰 현황을 한눈에 확인
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Star,
  Clock,
  CheckCircle,
  XCircle,
  Coins,
  MessageSquare,
  Sparkles,
  Link2,
  FileText,
  PenLine,
} from 'lucide-react'
import { Badge } from '@/components/ui-base/badge'
import { Skeleton } from '@/components/ui-base/skeleton'
import { PageHeader } from '@/components/layout/PageHeader'
import type { MyReviewsResponse, ReportReviewStatus, ExternalReviewDisplayStatus } from '@/types/mypage'
import { REVIEW_STATUS_DISPLAY } from '@/types/mypage'

export default function MyReviewsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<MyReviewsResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch('/api/mypage/reviews')
        const json = await res.json()

        if (res.status === 401) {
          router.push('/?auth=true&redirect=/mypage/reviews')
          return
        }

        if (!res.ok) {
          throw new Error(json.error || 'Failed to fetch reviews')
        }

        setData(json)
      } catch (err) {
        console.error('Fetch reviews error:', err)
        setError(err instanceof Error ? err.message : '리뷰를 불러오는데 실패했습니다')
      } finally {
        setLoading(false)
      }
    }

    fetchReviews()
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

  const { reportReviewStatuses, stats } = data || {
    reportReviewStatuses: [],
    stats: { totalInternal: 0, totalExternal: 0, totalPointsEarned: 0, pendingCount: 0, approvedCount: 0, rejectedCount: 0 },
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
                <MessageSquare className="size-5 text-[#1A1A2E]" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#F5EFE6] font-serif-heading">
                  내 리뷰
                </h1>
                <p className="text-sm text-[#9B9BAB]">
                  작성한 리뷰 {stats.totalInternal + stats.totalExternal}개
                </p>
              </div>
            </div>
            <div className="mt-4 divider-gold" />
          </div>

          {/* 통계 카드 */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-3 text-center">
              <Clock className="size-5 text-yellow-500 mx-auto mb-1" />
              <p className="text-lg font-bold text-[#F5EFE6]">{stats.pendingCount}</p>
              <p className="text-xs text-[#9B9BAB]">심사중</p>
            </div>
            <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-3 text-center">
              <CheckCircle className="size-5 text-green-500 mx-auto mb-1" />
              <p className="text-lg font-bold text-[#F5EFE6]">{stats.approvedCount}</p>
              <p className="text-xs text-[#9B9BAB]">승인</p>
            </div>
            <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-3 text-center">
              <Coins className="size-5 text-[#C5A572] mx-auto mb-1" />
              <p className="text-lg font-bold text-[#F5EFE6]">{stats.totalPointsEarned.toLocaleString()}</p>
              <p className="text-xs text-[#9B9BAB]">적립 포인트</p>
            </div>
          </div>

          {/* 보고서별 리뷰 현황 */}
          <div className="space-y-4">
            <h2 className="text-sm font-medium text-[#9B9BAB]">보고서별 리뷰 현황</h2>

            {reportReviewStatuses.length === 0 ? (
              <EmptyReportState />
            ) : (
              reportReviewStatuses.map((report) => (
                <ReportReviewCard key={report.reportId} report={report} />
              ))
            )}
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

// 보고서별 리뷰 카드 - 핵심 컴포넌트
function ReportReviewCard({ report }: { report: ReportReviewStatus }) {
  const { internalReview, externalReview } = report

  // 날짜 포맷
  const purchaseDate = new Date(report.purchasedAt).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  return (
    <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-4">
      {/* 보고서 정보 */}
      <div className="flex items-center gap-3 mb-4">
        <div className="size-10 rounded-lg bg-gradient-to-br from-[#C5A572]/20 to-[#D4B896]/20 border border-[#C5A572]/30 flex items-center justify-center flex-shrink-0">
          <FileText className="size-5 text-[#C5A572]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-[#F5EFE6] truncate">{report.productName}</p>
          <p className="text-xs text-[#9B9BAB]">{purchaseDate} 구매</p>
        </div>
      </div>

      {/* 리뷰 상태 - 2열 그리드 */}
      <div className="grid grid-cols-2 gap-2">
        {/* 내부 리뷰 상태 */}
        <ReviewStatusButton
          type="internal"
          hasReview={internalReview.hasReview}
          reportId={report.reportId}
          rating={internalReview.rating}
        />

        {/* 블로그 리뷰 상태 */}
        <ReviewStatusButton
          type="external"
          hasReview={externalReview.hasReview}
          reportId={report.reportId}
          status={externalReview.status}
          pointsEarned={externalReview.pointsEarned}
        />
      </div>
    </div>
  )
}

// 리뷰 상태 버튼 컴포넌트
function ReviewStatusButton({
  type,
  hasReview,
  reportId,
  rating,
  status,
  pointsEarned,
}: {
  type: 'internal' | 'external'
  hasReview: boolean
  reportId: string
  rating?: number
  status?: ExternalReviewDisplayStatus
  pointsEarned?: number | null
}) {
  const isInternal = type === 'internal'
  const label = isInternal ? '내부 리뷰' : '블로그 리뷰'
  const href = isInternal
    ? `/reviews?reportId=${reportId}&tab=internal`
    : `/reviews?reportId=${reportId}&tab=external`

  // 완료된 경우
  if (hasReview) {
    // 외부 리뷰 상태별 표시
    if (!isInternal && status) {
      const statusDisplay = REVIEW_STATUS_DISPLAY[status]
      return (
        <div className="flex flex-col items-center gap-1 p-3 rounded-lg bg-[#0F0F1A]/60 border border-[#2D2D44]">
          <div className="flex items-center gap-1">
            {status === 'approved' ? (
              <CheckCircle className="size-4 text-green-500" />
            ) : status === 'pending' ? (
              <Clock className="size-4 text-yellow-500" />
            ) : (
              <XCircle className="size-4 text-red-500" />
            )}
            <span className="text-xs text-[#9B9BAB]">{label}</span>
          </div>
          <Badge className={`${statusDisplay.bgColor} ${statusDisplay.color} border-0 text-xs`}>
            {statusDisplay.label}
          </Badge>
          {status === 'approved' && pointsEarned && pointsEarned > 0 && (
            <span className="text-xs text-green-500 font-medium">
              +{pointsEarned.toLocaleString()}P
            </span>
          )}
        </div>
      )
    }

    // 내부 리뷰 완료
    return (
      <div className="flex flex-col items-center gap-1 p-3 rounded-lg bg-[#0F0F1A]/60 border border-[#2D2D44]">
        <div className="flex items-center gap-1">
          <CheckCircle className="size-4 text-green-500" />
          <span className="text-xs text-[#9B9BAB]">{label}</span>
        </div>
        {rating && (
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`size-3 ${
                  i < rating ? 'text-yellow-500 fill-yellow-500' : 'text-[#2D2D44]'
                }`}
              />
            ))}
          </div>
        )}
        <span className="text-xs text-green-500">완료</span>
      </div>
    )
  }

  // 미작성 - 클릭 가능한 버튼
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-1 p-3 rounded-lg bg-[#C5A572]/5 border border-[#C5A572]/30 hover:bg-[#C5A572]/10 hover:border-[#C5A572]/50 transition-all group"
    >
      <div className="flex items-center gap-1">
        {isInternal ? (
          <PenLine className="size-4 text-[#C5A572] group-hover:scale-110 transition-transform" />
        ) : (
          <Link2 className="size-4 text-[#C5A572] group-hover:scale-110 transition-transform" />
        )}
        <span className="text-xs text-[#9B9BAB]">{label}</span>
      </div>
      <span className="text-xs text-[#C5A572] font-medium">작성하기</span>
    </Link>
  )
}

// 보고서가 없는 경우
function EmptyReportState() {
  return (
    <div className="text-center py-12 bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20">
      <div className="size-16 mx-auto mb-4 rounded-full bg-[#C5A572]/10 border border-[#C5A572]/30 flex items-center justify-center">
        <FileText className="size-8 text-[#C5A572]/50" />
      </div>
      <h3 className="text-lg font-medium text-[#F5EFE6] mb-2">구매한 보고서가 없습니다</h3>
      <p className="text-sm text-[#9B9BAB] mb-4">
        보고서를 구매하면 리뷰를 작성할 수 있어요
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-4 py-2 bg-[#C5A572] text-[#1A1A2E] rounded-lg text-sm font-medium hover:bg-[#D4B896] transition-colors"
      >
        보고서 구매하기
      </Link>
    </div>
  )
}
