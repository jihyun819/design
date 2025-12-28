'use client'

import { ReportCardData, ReportCardWithReview } from '@/types/report'
import ReportCard from '@/components/report/ReportCard'
import EmptyState from './EmptyState'

interface ReportListProps {
  reports: (ReportCardData | ReportCardWithReview)[]
  /** 리뷰 상태 표시 여부 */
  showReviewStatus?: boolean
}

export default function ReportList({ reports, showReviewStatus = false }: ReportListProps) {
  // 전체가 비어있는 경우
  if (reports.length === 0) {
    return (
      <EmptyState
        icon="📄"
        title="아직 보고서가 없습니다"
        description="첫 번째 사주 보고서를 신청해보세요!"
        actionLabel="보고서 신청하기"
        actionHref="/"
      />
    )
  }

  return (
    <div className="space-y-4">
      {reports.map(report => (
        <ReportCard key={report.id} report={report} showReviewStatus={showReviewStatus} />
      ))}
    </div>
  )
}
