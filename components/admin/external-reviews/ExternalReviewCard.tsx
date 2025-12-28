'use client'

/**
 * ExternalReviewCard Component
 *
 * 외부 리뷰 카드 컴포넌트
 */

import { useState } from 'react'
import { Button } from '@/components/ui-base/button'
import { Badge } from '@/components/ui-base/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import { Textarea } from '@/components/ui-base/textarea'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { ExternalLink, Loader2, Search, ThumbsUp, ThumbsDown } from 'lucide-react'
import type { ExternalReviewListItem as ExternalReviewResponse } from '@/types/review'

// =============================================================================
// Types
// =============================================================================

export interface ExternalReviewCardProps {
  review: ExternalReviewResponse
  platformLabel: string
  statusLabel: { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }
  isVerifying: boolean
  isUpdating: boolean
  onVerify: () => void
  onApprove: (id: string, comment: string, amount: number) => void
  onReject: (id: string, comment: string) => void
}

// =============================================================================
// Component
// =============================================================================

export function ExternalReviewCard({
  review,
  platformLabel,
  statusLabel,
  isVerifying,
  isUpdating,
  onVerify,
  onApprove,
  onReject,
}: ExternalReviewCardProps) {
  const [adminComment, setAdminComment] = useState(review.admin_comment || '')
  const [paybackAmount, setPaybackAmount] = useState(review.payback_amount || 5000)

  const canApproveReject = review.status === 'verified' || review.status === 'manual_review'
  const isProcessing = isVerifying || isUpdating

  return (
    <Card className="border-slate-200 bg-white">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-base text-slate-900">{review.user_name}</CardTitle>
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
          <p className="text-sm font-medium text-slate-700 mb-1">블로그 URL</p>
          <a
            href={review.blog_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:underline break-all inline-flex items-center gap-1"
          >
            {review.blog_url}
            <ExternalLink className="size-3" />
          </a>
        </div>

        {/* 검증 데이터 */}
        {(review.title || review.content_preview || review.keyword_matched) && (
          <div className="rounded-lg bg-slate-50 border border-slate-100 p-4 space-y-3">
            {review.title && (
              <div>
                <p className="text-sm font-medium text-slate-700">제목</p>
                <p className="text-sm text-slate-900">{review.title}</p>
              </div>
            )}
            {review.content_preview && (
              <div>
                <p className="text-sm font-medium text-slate-700">본문 미리보기</p>
                <p className="text-sm text-slate-600">{review.content_preview}</p>
              </div>
            )}
            {review.keyword_matched && review.keyword_matched.length > 0 && (
              <div>
                <p className="text-sm font-medium text-slate-700">매칭된 키워드</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {review.keyword_matched.map((keyword, i) => (
                    <Badge key={i} variant="secondary" className="bg-violet-100 text-violet-700">{keyword}</Badge>
                  ))}
                </div>
              </div>
            )}
            {review.verified_at && (
              <p className="text-xs text-slate-400">검증 시간: {new Date(review.verified_at).toLocaleString('ko-KR')}</p>
            )}
          </div>
        )}

        {/* 검증 버튼 */}
        {review.status === 'pending' && (
          <Button onClick={onVerify} disabled={isProcessing} className="w-full">
            {isVerifying ? (
              <><Loader2 className="size-4 mr-2 animate-spin" />검증 중...</>
            ) : (
              <><Search className="size-4 mr-2" />URL 크롤링 및 검증</>
            )}
          </Button>
        )}

        {/* 승인/거부 UI */}
        {canApproveReject && (
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <div className="space-y-2">
              <Label htmlFor={`comment-${review.id}`} className="text-slate-700">관리자 코멘트</Label>
              <Textarea
                id={`comment-${review.id}`}
                value={adminComment}
                onChange={(e) => setAdminComment(e.target.value)}
                placeholder="승인/거부 사유를 입력하세요"
                rows={3}
                disabled={isProcessing}
                className="bg-white border-slate-200"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`payback-${review.id}`} className="text-slate-700">페이백 금액 (원)</Label>
              <Input
                id={`payback-${review.id}`}
                type="number"
                value={paybackAmount}
                onChange={(e) => setPaybackAmount(parseInt(e.target.value) || 0)}
                min={0}
                step={1000}
                disabled={isProcessing}
                className="bg-white border-slate-200"
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => onApprove(review.id, adminComment, paybackAmount)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                disabled={isProcessing}
              >
                {isUpdating ? (
                  <><Loader2 className="size-4 mr-2 animate-spin" />처리 중...</>
                ) : (
                  <><ThumbsUp className="size-4 mr-2" />승인</>
                )}
              </Button>
              <Button
                variant="destructive"
                onClick={() => onReject(review.id, adminComment)}
                className="flex-1"
                disabled={isProcessing}
              >
                {isUpdating ? (
                  <><Loader2 className="size-4 mr-2 animate-spin" />처리 중...</>
                ) : (
                  <><ThumbsDown className="size-4 mr-2" />거부</>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* 결과 표시 */}
        {(review.status === 'approved' || review.status === 'rejected') && (
          <div className={`rounded-lg p-4 ${review.status === 'approved' ? 'bg-emerald-50 border border-emerald-100' : 'bg-red-50 border border-red-100'}`}>
            {review.admin_comment && (
              <>
                <p className="text-sm font-medium text-slate-700 mb-1">관리자 코멘트</p>
                <p className="text-sm text-slate-600">{review.admin_comment}</p>
              </>
            )}
            {review.status === 'approved' && review.payback_amount && review.payback_amount > 0 && (
              <div className="mt-3 flex items-center gap-2">
                <p className="text-sm font-medium text-slate-700">페이백: {review.payback_amount.toLocaleString()}원</p>
                {review.payback_status === 'paid' ? (
                  <Badge className="bg-emerald-600">환불 완료</Badge>
                ) : (
                  <Badge variant="outline" className="text-yellow-600 border-yellow-500 bg-yellow-50">대기 중</Badge>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
