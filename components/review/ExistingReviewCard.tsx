'use client'

import { memo } from 'react'
import { Alert, AlertDescription } from '@/components/ui-base/alert'
import type { ExternalReview } from './reviewHelpers'
import { getStatusInfo } from './reviewHelpers'

interface ExistingReviewCardProps {
  review: ExternalReview
}

/**
 * 기존 리뷰 상태 표시 카드
 * 이미 제출된 외부 리뷰의 상세 정보와 상태를 표시합니다.
 */
export const ExistingReviewCard = memo(function ExistingReviewCard({
  review
}: ExistingReviewCardProps) {
  const statusInfo = getStatusInfo(review.status)

  return (
    <div className="relative">
      <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A572]/20 via-[#D4B896]/30 to-[#C5A572]/20 blur-xl rounded-3xl" />
      <div className="relative bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-6">
        <div className="h-[2px] absolute top-0 left-0 right-0 bg-gradient-to-r from-transparent via-[#C5A572] to-transparent rounded-t-2xl" />

        <div className="space-y-4">
          <h3 className="text-xl font-bold text-[#F5EFE6]" style={{ fontFamily: "'Noto Serif KR', serif" }}>
            제출된 블로그 리뷰
          </h3>

          {/* 상태 카드 */}
          <div className={`${statusInfo.bgColor} ${statusInfo.borderColor} border rounded-xl p-4 space-y-3`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{statusInfo.icon}</span>
                <span className={`text-lg font-semibold ${statusInfo.color}`}>
                  {statusInfo.label}
                </span>
              </div>
              <span className="text-xs text-[#9B9BAB]">
                {new Date(review.created_at).toLocaleDateString('ko-KR')}
              </span>
            </div>

            <div className="space-y-2">
              <div>
                <p className="text-xs text-[#9B9BAB] mb-1">블로그 URL</p>
                <a
                  href={review.blog_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[#D4B896] hover:underline break-all"
                >
                  {review.blog_url}
                </a>
              </div>

              {review.title && (
                <div>
                  <p className="text-xs text-[#9B9BAB] mb-1">블로그 제목</p>
                  <p className="text-sm text-[#F5EFE6]">{review.title}</p>
                </div>
              )}

              {review.keyword_matched && review.keyword_matched.length > 0 && (
                <div>
                  <p className="text-xs text-[#9B9BAB] mb-1">매칭된 키워드</p>
                  <div className="flex flex-wrap gap-1.5">
                    {review.keyword_matched.map((keyword, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-1 rounded bg-[#C5A572]/20 text-[#D4B896] border border-[#C5A572]/30"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* 거부 사유 표시 */}
              {review.status === 'rejected' && review.admin_comment && (
                <div className="mt-3 pt-3 border-t border-red-500/30">
                  <p className="text-xs text-red-400 font-semibold mb-1">거부 사유</p>
                  <p className="text-sm text-red-300">{review.admin_comment}</p>
                </div>
              )}

              {/* 승인 완료 - 페이백 정보 */}
              {review.status === 'approved' && (
                <div className="mt-3 pt-3 border-t border-green-500/30">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-green-400 font-semibold">페이백 금액</p>
                    <p className="text-lg text-green-300 font-bold">
                      {review.payback_amount?.toLocaleString()}원
                    </p>
                  </div>
                  <p className="text-xs text-green-300/80 mt-1">
                    {review.payback_status === 'paid' ? '지급 완료' : '지급 대기 중'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* 안내 메시지 */}
          {review.status === 'pending_verification' && (
            <Alert className="bg-blue-500/10 border-blue-500/30">
              <AlertDescription className="text-blue-400 text-sm">
                블로그 글을 자동으로 검증하고 있습니다. 잠시만 기다려주세요.
              </AlertDescription>
            </Alert>
          )}
          {review.status === 'verified' && (
            <Alert className="bg-green-500/10 border-green-500/30">
              <AlertDescription className="text-green-400 text-sm">
                블로그 글이 확인되었습니다! 관리자 승인 후 페이백을 지급해드립니다. (1-3일 소요)
              </AlertDescription>
            </Alert>
          )}
          {review.status === 'manual_review' && (
            <Alert className="bg-yellow-500/10 border-yellow-500/30">
              <AlertDescription className="text-yellow-400 text-sm">
                추가 검토가 필요합니다. 관리자가 직접 확인 후 연락드리겠습니다.
              </AlertDescription>
            </Alert>
          )}
          {review.status === 'approved' && (
            <Alert className="bg-green-500/10 border-green-500/30">
              <AlertDescription className="text-green-400 text-sm">
                리뷰가 승인되었습니다! 페이백이 지급되었습니다. 감사합니다.
              </AlertDescription>
            </Alert>
          )}
          {review.status === 'rejected' && (
            <Alert className="bg-red-500/10 border-red-500/30">
              <AlertDescription className="text-red-400 text-sm">
                리뷰가 거부되었습니다. 위 거부 사유를 확인해주세요.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </div>
    </div>
  )
})

ExistingReviewCard.displayName = 'ExistingReviewCard'
