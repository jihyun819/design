'use client'

import { Card } from '@/components/ui-base/card'
import { Separator } from '@/components/ui-base/separator'
import { ReviewWithUser } from '@/types/review'
import StarRating from './StarRating'
import { formatRelativeTime } from '@/lib/date/format'

interface ReviewListProps {
  reviews: ReviewWithUser[]
  showTitle?: boolean
}

export default function ReviewList({ reviews, showTitle = true }: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <Card className="bg-[#1A1A2E] border-[#C5A572]/20 p-8 text-center">
        <div className="text-[#C5A572] text-5xl mb-4">📝</div>
        <p className="text-[#F5EFE6] font-medium mb-2">
          아직 작성된 리뷰가 없습니다
        </p>
        <p className="text-sm text-[#9B9BAB]">
          첫 번째 리뷰를 작성해보세요!
        </p>
      </Card>
    )
  }

  // 평균 별점 계산
  const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length

  return (
    <div className="space-y-6">
      {showTitle && (
        <div>
          <h3 className="text-xl font-bold text-[#F5EFE6] mb-2">고객 리뷰</h3>
          <div className="flex items-center gap-3">
            <StarRating
              rating={averageRating}
              readonly
              size="md"
            />
            <span className="text-lg font-semibold text-[#D4B896]">
              {averageRating.toFixed(1)}
            </span>
            <span className="text-sm text-[#9B9BAB]">
              ({reviews.length}개의 리뷰)
            </span>
          </div>
        </div>
      )}

      <Separator className="bg-[#C5A572]/20" />

      {/* 리뷰 목록 */}
      <div className="space-y-4">
        {reviews.map((review) => (
          <Card key={review.id} className="bg-[#1A1A2E] border-[#C5A572]/20 p-5">
            <div className="space-y-3">
              {/* 헤더: 사용자 정보 & 별점 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {/* 아바타 */}
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C5A572] to-[#D4B896] flex items-center justify-center text-[#1A1A2E] font-semibold">
                    {review.user_name.charAt(0)}
                  </div>

                  <div>
                    <p className="font-medium text-[#F5EFE6]">
                      {review.user_name}
                    </p>
                    <p className="text-xs text-[#9B9BAB]">
                      {formatRelativeTime(review.created_at)}
                    </p>
                  </div>
                </div>

                <StarRating
                  rating={review.rating}
                  readonly
                  size="sm"
                />
              </div>

              {/* 리뷰 내용 */}
              <p className="text-[#F5EFE6]/85 leading-relaxed whitespace-pre-line">
                {review.comment}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* 더보기 버튼 (추후 구현) */}
      {reviews.length >= 5 && (
        <div className="text-center">
          <button className="text-sm text-[#D4B896] hover:text-[#C5A572] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#C5A572] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F1A] rounded-md px-4 py-3 min-h-[44px]">
            리뷰 더보기 →
          </button>
        </div>
      )}
    </div>
  )
}
