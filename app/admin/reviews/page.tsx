'use client'

import { RefreshCw, MessageSquare, Eye, Star } from 'lucide-react'
import { Button } from '@/components/ui-base/button'
import { Badge } from '@/components/ui-base/badge'
import { DataTable, Column } from '@/components/admin/DataTable'
import { LoadingState } from '@/components/admin/LoadingState'
import { InlineErrorState } from '@/components/admin/ErrorState'
import { StatsCard } from '@/components/admin/StatsCard'
import { ReviewWithUser } from '@/types/review'
import { useAdminReviews } from '@/hooks/admin/reviews'

const renderStars = (rating: number) => {
  return Array(rating).fill(null).map((_, i) => (
    <Star key={i} className="size-4 fill-yellow-400 text-yellow-400 inline" />
  ))
}

export default function AdminReviewsPage() {
  const {
    reviews,
    stats,
    isLoading,
    error,
    updatingReviewId,
    fetchReviews,
    handleTogglePublic,
    handleDelete,
  } = useAdminReviews()

  const columns: Column<ReviewWithUser>[] = [
    { header: '작성자', accessor: 'user_name' },
    {
      header: '별점',
      accessor: 'rating',
      cell: (value) => (
        <div className="flex items-center gap-1">
          {renderStars(value)} <span className="text-slate-500 ml-1">({value}/5)</span>
        </div>
      ),
    },
    {
      header: '댓글',
      accessor: 'comment',
      cell: (value) => (
        <div className="max-w-md truncate" title={value || ''}>
          {value || '-'}
        </div>
      ),
    },
    {
      header: '공개 여부',
      accessor: 'is_public',
      cell: (value) => (
        <Badge variant={value ? 'default' : 'secondary'}>{value ? '공개' : '비공개'}</Badge>
      ),
    },
    {
      header: '작성일',
      accessor: 'created_at',
      cell: (value) => new Date(value).toLocaleDateString('ko-KR'),
    },
    {
      header: '액션',
      accessor: (row) => {
        const isUpdating = updatingReviewId === row.id
        return (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={row.is_public ? 'outline' : 'default'}
              onClick={() => handleTogglePublic(row.id)}
              disabled={isUpdating}
            >
              {isUpdating ? '처리중...' : row.is_public ? '비공개' : '공개'}
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => handleDelete(row.id)}
              disabled={isUpdating}
            >
              {isUpdating ? '처리중...' : '삭제'}
            </Button>
          </div>
        )
      },
    },
  ]

  if (isLoading) {
    return <LoadingState title="리뷰 로딩 중..." />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">내부 리뷰 관리</h2>
          <p className="text-sm text-slate-600">사용자가 작성한 리뷰를 관리합니다</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchReviews}>
          <RefreshCw className="size-4 mr-2" />
          새로고침
        </Button>
      </div>

      {error && <InlineErrorState error={error} onRetry={fetchReviews} />}

      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard
          title="전체 리뷰"
          value={`${stats.total}개`}
          icon={MessageSquare}
          variant="default"
        />
        <StatsCard
          title="공개 리뷰"
          value={`${stats.public}개`}
          icon={Eye}
          variant="success"
        />
        <StatsCard
          title="평균 별점"
          value={`${stats.average_rating > 0 ? stats.average_rating.toFixed(1) : '0.0'} / 5.0`}
          icon={Star}
          variant="warning"
        />
      </div>

      <DataTable data={reviews} columns={columns} searchable searchPlaceholder="리뷰 검색..." />
    </div>
  )
}