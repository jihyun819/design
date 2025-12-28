'use client'

import Link from 'next/link'
import { Card } from '@/components/ui-base/card'
import { Badge } from '@/components/ui-base/badge'
import { Button } from '@/components/ui-base/button'
import { ReportCardData, ReportCardWithReview } from '@/types/report'
import {
  getReportStatusText,
  getReportStatusColor,
  getReportStatusIcon,
  getReopenRemainingDays,
  canAccessReport
} from '@/lib/report/status'
import { formatSimpleDate, formatRelativeTime } from '@/lib/date/format'
import { Star, PenLine, Coins, CheckCircle, Clock } from 'lucide-react'

interface ReportCardProps {
  report: ReportCardData | ReportCardWithReview
  /** 리뷰 상태 표시 여부 (마이페이지에서 true) */
  showReviewStatus?: boolean
}

export default function ReportCard({ report, showReviewStatus = false }: ReportCardProps) {
  const canAccess = canAccessReport(report.status, report.reopenUntil)
  const remainingDays = getReopenRemainingDays(report.reopenUntil)

  // 리뷰 상태 (확장된 타입인 경우에만)
  const reviewStatus = 'reviewStatus' in report ? report.reviewStatus : undefined
  const showReviewCTA = showReviewStatus && report.status === 'completed' && canAccess

  return (
    <Card className="p-5 hover:shadow-lg transition-shadow bg-[#1A1A2E] border-[#C5A572]/20">
      <div className="flex flex-col gap-4">
        {/* 헤더 */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-bold text-[#F5EFE6]">
                {report.categoryName}
              </h3>
              <Badge
                variant="outline"
                className={getReportStatusColor(report.status)}
              >
                {getReportStatusIcon(report.status)} {getReportStatusText(report.status)}
              </Badge>
            </div>

            {report.customerName && (
              <p className="text-sm text-[#D4B896]">
                {report.customerName}님의 보고서
              </p>
            )}
          </div>
        </div>

        {/* 날짜 정보 - 컴팩트하게 */}
        <div className="flex items-center gap-3 text-sm text-[#9B9BAB]">
          <span>{formatSimpleDate(report.createdAt)}</span>
          {report.status === 'completed' && report.reopenUntil && (
            <>
              <span className="text-[#2D2D44]">•</span>
              {canAccess ? (
                <span className="text-[#D4B896]">{remainingDays}일 남음</span>
              ) : (
                <span className="text-red-400">만료됨</span>
              )}
            </>
          )}
        </div>

        {/* 액션 버튼 */}
        <div className="flex gap-2">
          {report.status === 'completed' && canAccess && (
            <Button asChild className="flex-1">
              <Link href={`/report/${report.id}`}>보고서 보기</Link>
            </Button>
          )}

          {report.status === 'completed' && !canAccess && (
            <Button variant="outline" className="flex-1" disabled>
              열람 기간 만료
            </Button>
          )}

          {report.status === 'processing' && (
            <Button variant="outline" className="flex-1" disabled>
              🔄 생성 중...
            </Button>
          )}

          {report.status === 'pending' && (
            <Button variant="outline" className="flex-1" disabled>
              ⏳ 대기 중
            </Button>
          )}

          {report.status === 'failed' && (
            <Button variant="destructive" className="flex-1" disabled>
              ❌ 생성 실패
            </Button>
          )}
        </div>

        {/* 리뷰 상태/CTA 섹션 - 완료된 보고서만 */}
        {showReviewCTA && (
          <div className="pt-3 border-t border-[#2D2D44]">
            <ReviewStatusSection reportId={report.id} reviewStatus={reviewStatus} />
          </div>
        )}
      </div>
    </Card>
  )
}

/** 리뷰 상태 섹션 (보고서 카드 내) */
function ReviewStatusSection({
  reportId,
  reviewStatus,
}: {
  reportId: string
  reviewStatus?: ReportCardWithReview['reviewStatus']
}) {
  const internalDone = reviewStatus?.internal?.hasReview ?? false
  const externalDone = reviewStatus?.external?.hasReview ?? false
  const internalRating = reviewStatus?.internal?.rating
  const externalStatus = reviewStatus?.external?.status
  const externalPoints = reviewStatus?.external?.pointsEarned

  // 둘 다 작성 완료
  if (internalDone && externalDone) {
    return (
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle className="size-4 text-green-500" />
          <span className="text-sm text-[#9B9BAB]">리뷰 작성 완료</span>
        </div>
        <div className="flex items-center gap-2">
          {internalRating && (
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`size-3 ${i < internalRating ? 'text-yellow-500 fill-yellow-500' : 'text-[#2D2D44]'}`}
                />
              ))}
            </div>
          )}
          {externalStatus === 'approved' && externalPoints && (
            <span className="text-xs text-green-500 font-medium">+{externalPoints.toLocaleString()}P</span>
          )}
          {externalStatus === 'pending' && (
            <Badge className="bg-yellow-100 text-yellow-700 text-xs border-0">심사중</Badge>
          )}
        </div>
      </div>
    )
  }

  // 내부 리뷰만 작성 완료
  if (internalDone && !externalDone) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="size-4 text-green-500" />
            <span className="text-sm text-[#9B9BAB]">내부 리뷰 완료</span>
            {internalRating && (
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`size-3 ${i < internalRating ? 'text-yellow-500 fill-yellow-500' : 'text-[#2D2D44]'}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
        <Link
          href={`/reviews?reportId=${reportId}&tab=external`}
          className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#C5A572]/10 border border-[#C5A572]/30 hover:bg-[#C5A572]/20 hover:border-[#C5A572]/50 transition-all"
        >
          <Coins className="size-4 text-[#C5A572]" />
          <span className="text-sm text-[#C5A572] font-medium">블로그 리뷰 작성하고 최대 5,000P</span>
        </Link>
      </div>
    )
  }

  // 외부 리뷰만 작성 완료
  if (!internalDone && externalDone) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {externalStatus === 'approved' && (
              <>
                <CheckCircle className="size-4 text-green-500" />
                <span className="text-sm text-[#9B9BAB]">블로그 리뷰 승인</span>
                {externalPoints && (
                  <span className="text-xs text-green-500 font-medium">+{externalPoints.toLocaleString()}P</span>
                )}
              </>
            )}
            {externalStatus === 'pending' && (
              <>
                <Clock className="size-4 text-yellow-500" />
                <span className="text-sm text-[#9B9BAB]">블로그 리뷰 심사중</span>
              </>
            )}
          </div>
        </div>
        <Link
          href={`/reviews?reportId=${reportId}&tab=internal`}
          className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#C5A572]/10 border border-[#C5A572]/30 hover:bg-[#C5A572]/20 hover:border-[#C5A572]/50 transition-all"
        >
          <PenLine className="size-4 text-[#C5A572]" />
          <span className="text-sm text-[#C5A572] font-medium">내부 리뷰 작성하기</span>
        </Link>
      </div>
    )
  }

  // 둘 다 미작성 - 리뷰 작성 CTA
  return (
    <Link
      href={`/reviews?reportId=${reportId}&tab=internal`}
      className="flex items-center justify-center gap-2 py-3 rounded-lg bg-gradient-to-r from-[#C5A572]/20 to-[#D4B896]/20 border border-[#C5A572]/40 hover:border-[#C5A572]/60 transition-all group"
    >
      <PenLine className="size-4 text-[#C5A572] group-hover:scale-110 transition-transform" />
      <span className="text-sm text-[#C5A572] font-medium">리뷰 작성하고 포인트 받기</span>
      <Coins className="size-4 text-[#C5A572]" />
    </Link>
  )
}
