/**
 * External Reviews Tab Component
 *
 * 외부 블로그 리뷰 검증 탭
 */

'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Button } from '@/components/ui-base/button'
import { Badge } from '@/components/ui-base/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import { Textarea } from '@/components/ui-base/textarea'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui-base/tabs'
import { toast } from 'sonner'

import { StatsCard } from '@/components/admin/StatsCard'
import { getExternalReviews, verifyExternalReview, updateExternalReviewStatus } from '@/lib/services/reviewService'
import type { ExternalReviewListItem as ExternalReviewResponse } from '@/types/review'
import { Clock, FileCheck, CheckCircle, AlertTriangle, ThumbsUp, XCircle } from 'lucide-react'

// 필터 타입
type FilterStatus = 'all' | 'pending' | 'pending_verification' | 'verified' | 'manual_review' | 'approved' | 'rejected'

export function ExternalReviewsTab() {
  const [reviews, setReviews] = useState<ExternalReviewResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [verifying, setVerifying] = useState<string | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<FilterStatus>('all')
  const [pagination, setPagination] = useState({ total: 0, limit: 20, offset: 0, has_more: false })

  // 리뷰 목록 조회
  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const result = await getExternalReviews()

      if (result.success && result.data) {
        setReviews(result.data.data)
        setPagination(result.data.pagination)
      } else {
        throw new Error(result.error || 'Failed to fetch reviews')
      }
    } catch (err) {
      console.error('Fetch error:', err)
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchReviews()
  }, [fetchReviews])

  // URL 검증 (크롤링 + 키워드 매칭)
  const handleVerify = async (id: string) => {
    setVerifying(id)

    try {
      const result = await verifyExternalReview(id)

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Verification failed')
      }

      const verifyData = result.data

      // 결과에 따라 리뷰 업데이트
      setReviews(
        reviews.map((review) => {
          if (review.id === id) {
            return {
              ...review,
              status: verifyData.status as ExternalReviewResponse['status'],
              title: verifyData.title || review.title,
              content_preview: verifyData.content_preview || review.content_preview,
              keyword_matched: verifyData.match_result
                ? [...verifyData.match_result.title_matched, ...verifyData.match_result.content_matched]
                : [],
              verified_at: new Date().toISOString(),
            }
          }
          return review
        })
      )

      // 결과 알림
      if (verifyData.match_result?.passed) {
        toast.success(`검증 완료: ${verifyData.match_result.message}`)
      } else if (verifyData.match_result && !verifyData.match_result.passed) {
        toast.warning(`키워드 매칭 실패: ${verifyData.match_result.message || '수동 검토가 필요합니다.'}`)
      } else {
        toast.warning(`크롤링 실패: ${verifyData.error_message || '수동 검토로 전환되었습니다.'}`)
      }
    } catch (err) {
      console.error('Verify error:', err)
      const errorMessage = err instanceof Error ? err.message : 'Verification failed'
      toast.error(errorMessage)
    } finally {
      setVerifying(null)
    }
  }

  // 승인/거부 공통 처리
  const handleUpdateReview = async (
    id: string,
    status: 'approved' | 'rejected',
    adminComment: string
  ) => {
    setUpdating(id)
    try {
      const result = await updateExternalReviewStatus({
        review_id: id,
        status,
        admin_comment: adminComment,
        payback_amount: 0, // 포인트 시스템에서는 자동 계산되므로 0으로 설정
      })

      if (!result.success) {
        throw new Error(result.error || `${status === 'approved' ? '승인' : '거부'} 실패`)
      }

      const pointsResult = result.data?.points_result

      setReviews((prevReviews) =>
        prevReviews.map((review) =>
          review.id === id
            ? {
                ...review,
                status,
                admin_comment: adminComment,
                payback_amount: pointsResult?.points || 0,
                payback_status: pointsResult?.success ? 'paid' as const : review.payback_status,
              }
            : review
        )
      )

      if (status === 'approved') {
        if (pointsResult?.success) {
          toast.success(
            `승인 완료! ${pointsResult.tier_name} - ${pointsResult.points?.toLocaleString()}P가 지급되었습니다.`
          )
        } else if (pointsResult?.error) {
          toast.warning(`승인되었으나 포인트 지급 실패: ${pointsResult.error}`)
        } else {
          toast.success('승인되었습니다.')
        }
      } else {
        toast.success('거부되었습니다.')
      }
    } catch (err) {
      console.error('Update error:', err)
      const errorMessage = err instanceof Error ? err.message : '처리 중 오류가 발생했습니다.'
      toast.error(errorMessage)
    } finally {
      setUpdating(null)
    }
  }

  const handleApprove = (id: string, adminComment: string) => {
    handleUpdateReview(id, 'approved', adminComment)
  }

  const handleReject = (id: string, adminComment: string) => {
    handleUpdateReview(id, 'rejected', adminComment)
  }

  const statusLabels: Record<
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

  // 플랫폼 감지
  const detectPlatform = (url: string): string => {
    if (url.includes('blog.naver.com')) return '네이버'
    if (url.includes('tistory.com')) return '티스토리'
    if (url.includes('brunch.co.kr')) return '브런치'
    if (url.includes('velog.io')) return 'Velog'
    if (url.includes('medium.com')) return 'Medium'
    return '기타'
  }

  // 필터링된 리뷰 목록
  const filteredReviews = useMemo(() => {
    return filter === 'all' ? reviews : reviews.filter((r) => r.status === filter)
  }, [filter, reviews])

  // 통계 계산
  const stats = useMemo(() => {
    return {
      pending: reviews.filter((r) => r.status === 'pending').length,
      pending_verification: reviews.filter((r) => r.status === 'pending_verification').length,
      verified: reviews.filter((r) => r.status === 'verified').length,
      manual_review: reviews.filter((r) => r.status === 'manual_review').length,
      approved: reviews.filter((r) => r.status === 'approved').length,
      rejected: reviews.filter((r) => r.status === 'rejected').length,
    }
  }, [reviews])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-500">로딩 중...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-red-600">{error}</p>
          <Button onClick={fetchReviews} className="mt-2">
            다시 시도
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Button onClick={fetchReviews} variant="outline">
          새로고침
        </Button>
      </div>

      {/* 통계 카드 - StatsCard 컴포넌트 사용으로 디자인 일관성 유지 */}
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        <StatsCard
          title="대기 중"
          value={`${stats.pending}건`}
          icon={Clock}
          variant="warning"
        />
        <StatsCard
          title="자동 검증 대기"
          value={`${stats.pending_verification}건`}
          icon={FileCheck}
          variant="default"
        />
        <StatsCard
          title="검증 완료"
          value={`${stats.verified}건`}
          icon={CheckCircle}
          variant="primary"
        />
        <StatsCard
          title="수동 검토"
          value={`${stats.manual_review}건`}
          icon={AlertTriangle}
          variant="warning"
        />
        <StatsCard
          title="승인"
          value={`${stats.approved}건`}
          icon={ThumbsUp}
          variant="success"
        />
        <StatsCard
          title="거부"
          value={`${stats.rejected}건`}
          icon={XCircle}
          variant="danger"
        />
      </div>

      {/* 필터 탭 */}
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

      {/* 리뷰 목록 */}
      {filteredReviews.length === 0 ? (
        <div className="rounded-lg border p-8 text-center text-slate-500">
          {filter === 'all' ? '등록된 외부 리뷰가 없습니다.' : `${statusLabels[filter]?.label || filter} 상태의 리뷰가 없습니다.`}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => (
            <ExternalReviewCard
              key={review.id}
              review={review}
              platformLabel={detectPlatform(review.blog_url)}
              statusLabel={statusLabels[review.status]}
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

// ExternalReviewCard 컴포넌트
function ExternalReviewCard({
  review,
  platformLabel,
  statusLabel,
  isVerifying,
  isUpdating,
  onVerify,
  onApprove,
  onReject,
}: {
  review: ExternalReviewResponse
  platformLabel: string
  statusLabel: { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }
  isVerifying: boolean
  isUpdating: boolean
  onVerify: () => void
  onApprove: (id: string, comment: string) => void
  onReject: (id: string, comment: string) => void
}) {
  const [adminComment, setAdminComment] = useState(review.admin_comment || '')

  const canApproveReject = review.status === 'verified' || review.status === 'manual_review'
  const isProcessing = isVerifying || isUpdating

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-base">{review.user_name}</CardTitle>
            <p className="text-sm text-slate-500">{review.user_email}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline">{platformLabel}</Badge>
              <Badge variant={statusLabel.variant}>{statusLabel.label}</Badge>
            </div>
          </div>
          <div className="text-sm text-slate-500">
            {new Date(review.created_at).toLocaleDateString('ko-KR')}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium mb-1">블로그 URL</p>
          <a
            href={review.blog_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:underline break-all"
          >
            {review.blog_url}
          </a>
        </div>

        {/* 검증 데이터가 있는 경우 표시 */}
        {(review.title || review.content_preview || review.keyword_matched) && (
          <div className="rounded-md bg-slate-50 p-4 space-y-2">
            {review.title && (
              <div>
                <p className="text-sm font-medium">제목</p>
                <p className="text-sm">{review.title}</p>
              </div>
            )}
            {review.content_preview && (
              <div>
                <p className="text-sm font-medium">본문 미리보기</p>
                <p className="text-sm text-slate-600">{review.content_preview}</p>
              </div>
            )}
            {review.keyword_matched && review.keyword_matched.length > 0 && (
              <div>
                <p className="text-sm font-medium">매칭된 키워드</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {review.keyword_matched.map((keyword, i) => (
                    <Badge key={i} variant="secondary">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {review.verified_at && (
              <p className="text-xs text-slate-400">
                검증 시간: {new Date(review.verified_at).toLocaleString('ko-KR')}
              </p>
            )}
          </div>
        )}

        {/* 대기 상태: 검증 버튼 */}
        {review.status === 'pending' && (
          <Button onClick={onVerify} disabled={isProcessing} className="w-full">
            {isVerifying ? '검증 중...' : 'URL 크롤링 및 검증'}
          </Button>
        )}

        {/* 검증 완료 또는 수동 검토: 승인/거부 UI */}
        {canApproveReject && (
          <div className="space-y-4">
            {/* 자동 계산된 포인트 등급 표시 */}
            {review.auto_tier_score !== null && review.auto_tier_score !== undefined && (
              <div className="rounded-md bg-blue-50 p-3 space-y-1">
                <p className="text-sm font-medium text-blue-900">자동 계산된 등급 정보</p>
                <div className="flex items-center gap-2">
                  <Badge variant="default">점수: {review.auto_tier_score}/100</Badge>
                  {review.auto_tier_score >= 80 && <Badge>A등급 - 5,000P</Badge>}
                  {review.auto_tier_score >= 50 && review.auto_tier_score < 80 && <Badge>B등급 - 3,000P</Badge>}
                  {review.auto_tier_score < 50 && <Badge>C등급 - 1,000P</Badge>}
                </div>
                <p className="text-xs text-blue-700">
                  승인 시 위 등급에 따라 자동으로 포인트가 지급됩니다.
                </p>
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor={`comment-${review.id}`}>관리자 코멘트</Label>
              <Textarea
                id={`comment-${review.id}`}
                value={adminComment}
                onChange={(e) => setAdminComment(e.target.value)}
                placeholder="승인/거부 사유를 입력하세요"
                rows={3}
                disabled={isProcessing}
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={() => onApprove(review.id, adminComment)}
                className="flex-1"
                disabled={isProcessing}
              >
                {isUpdating ? '처리 중...' : '승인'}
              </Button>
              <Button
                variant="destructive"
                onClick={() => onReject(review.id, adminComment)}
                className="flex-1"
                disabled={isProcessing}
              >
                {isUpdating ? '처리 중...' : '거부'}
              </Button>
            </div>
          </div>
        )}

        {/* 승인/거부 완료: 결과 표시 */}
        {(review.status === 'approved' || review.status === 'rejected') && (
          <div className={`rounded-md p-4 ${review.status === 'approved' ? 'bg-green-50' : 'bg-red-50'}`}>
            {review.admin_comment && (
              <>
                <p className="text-sm font-medium mb-1">관리자 코멘트</p>
                <p className="text-sm">{review.admin_comment}</p>
              </>
            )}
            {review.status === 'approved' && review.payback_amount && review.payback_amount > 0 && (
              <div className="mt-2 flex items-center gap-2">
                <p className="text-sm font-medium">페이백: {review.payback_amount.toLocaleString()}원</p>
                {review.payback_status === 'paid' ? (
                  <Badge className="bg-green-600">환불 완료</Badge>
                ) : (
                  <Badge variant="outline" className="text-yellow-600 border-yellow-600">대기 중</Badge>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
