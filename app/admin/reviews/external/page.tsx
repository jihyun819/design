'use client'

/**
 * Admin External Reviews Page
 *
 * 외부 블로그 리뷰 검증 및 페이백 처리
 */

import { useEffect } from 'react'
import { Button } from '@/components/ui-base/button'
import { Card, CardContent } from '@/components/ui-base/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui-base/tabs'
import { LoadingState } from '@/components/admin/LoadingState'
import { ErrorState } from '@/components/admin/ErrorState'
import { StatsCard } from '@/components/admin/StatsCard'
import { RefreshCw, ExternalLink, Search, ThumbsUp, ThumbsDown, Clock, CheckCircle, Eye } from 'lucide-react'
import type { ExternalReviewListItem as ExternalReviewResponse } from '@/types/review'

// Components
import { ExternalReviewCard } from '@/components/admin/external-reviews/ExternalReviewCard'

// Hooks
import {
  useExternalReviews,
  useExternalReviewMutations,
  type FilterStatus,
} from '@/hooks/admin/external-reviews'

// =============================================================================
// Constants
// =============================================================================

const STATUS_LABELS: Record<
  ExternalReviewResponse['status'],
  { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }
> = {
  pending: { label: '대기', variant: 'secondary' },
  pending_verification: { label: '자동 검증 대기', variant: 'secondary' },
  verified: { label: '검증 완료', variant: 'default' },
  manual_review: { label: '수동 검토 필요', variant: 'outline' },
  approved: { label: '승인', variant: 'default' },
  rejected: { label: '거부', variant: 'destructive' },
}

// 플랫폼 감지 (OCP 원칙: 새 플랫폼 추가 시 객체만 확장)
const PLATFORMS: Record<string, string> = {
  'blog.naver.com': '네이버',
  'tistory.com': '티스토리',
  'brunch.co.kr': '브런치',
  'velog.io': 'Velog',
  'medium.com': 'Medium',
}

// =============================================================================
// Helpers
// =============================================================================

function detectPlatform(url: string): string {
  return Object.entries(PLATFORMS).find(([pattern]) => url.includes(pattern))?.[1] || '기타'
}

// =============================================================================
// Component
// =============================================================================

export default function AdminExternalReviewsPage() {
  // Hooks
  const {
    reviews,
    setReviews,
    filteredReviews,
    loading,
    error,
    filter,
    setFilter,
    stats,
    fetchReviews,
  } = useExternalReviews()

  const {
    verifying,
    updating,
    handleVerify,
    handleApprove,
    handleReject,
  } = useExternalReviewMutations({ setReviews })

  // Initial load
  useEffect(() => {
    fetchReviews()
  }, [fetchReviews])

  // Loading state
  if (loading) {
    return <LoadingState title="리뷰 로딩 중..." />
  }

  // Error state
  if (error) {
    return (
      <ErrorState
        title="외부 리뷰 검증"
        description="외부 블로그 리뷰를 검증하고 페이백을 처리합니다"
        error={error}
        onRetry={fetchReviews}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">외부 리뷰 검증</h2>
          <p className="text-sm text-slate-600">외부 블로그 리뷰를 검증하고 페이백을 처리합니다</p>
        </div>
        <Button onClick={fetchReviews} variant="outline" size="sm">
          <RefreshCw className="size-4 mr-2" />
          새로고침
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-6">
        <StatsCard title="대기 중" value={`${stats.pending}건`} icon={Clock} variant="warning" />
        <StatsCard title="자동 검증 대기" value={`${stats.pending_verification}건`} icon={Search} variant="primary" />
        <StatsCard title="검증 완료" value={`${stats.verified}건`} icon={CheckCircle} variant="success" />
        <StatsCard title="수동 검토" value={`${stats.manual_review}건`} icon={Eye} variant="warning" />
        <StatsCard title="승인" value={`${stats.approved}건`} icon={ThumbsUp} variant="success" />
        <StatsCard title="거부" value={`${stats.rejected}건`} icon={ThumbsDown} variant="danger" />
      </div>

      {/* Filter Tabs */}
      <Tabs value={filter} onValueChange={(value) => setFilter(value as FilterStatus)}>
        <TabsList>
          <TabsTrigger value="all">전체 ({reviews.length})</TabsTrigger>
          <TabsTrigger value="pending">대기 ({stats.pending})</TabsTrigger>
          <TabsTrigger value="pending_verification">자동검증대기 ({stats.pending_verification})</TabsTrigger>
          <TabsTrigger value="verified">검증됨 ({stats.verified})</TabsTrigger>
          <TabsTrigger value="manual_review">수동 검토 ({stats.manual_review})</TabsTrigger>
          <TabsTrigger value="approved">승인 ({stats.approved})</TabsTrigger>
          <TabsTrigger value="rejected">거부 ({stats.rejected})</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Review List */}
      {filteredReviews.length === 0 ? (
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-8 text-center">
            <div className="rounded-full bg-slate-100 p-4 mb-4 mx-auto w-fit">
              <ExternalLink className="size-8 text-slate-400" />
            </div>
            <p className="text-slate-700 font-medium">
              {filter === 'all' ? '등록된 외부 리뷰가 없습니다.' : `${STATUS_LABELS[filter]?.label || filter} 상태의 리뷰가 없습니다.`}
            </p>
            <p className="text-sm text-slate-500 mt-1">새 외부 리뷰가 등록되면 여기에 표시됩니다.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => (
            <ExternalReviewCard
              key={review.id}
              review={review}
              platformLabel={detectPlatform(review.blog_url)}
              statusLabel={STATUS_LABELS[review.status]}
              isVerifying={verifying === review.id}
              isUpdating={updating === review.id}
              onVerify={() => handleVerify(review.id)}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          ))}
        </div>
      )}
    </div>
  )
}
