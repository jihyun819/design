'use client'

/**
 * LuckyShopProductCardSkeleton 컴포넌트
 *
 * 상품 카드 로딩 스켈레톤
 */

import { Skeleton } from '@/components/ui-base/skeleton'
import { cn } from '@/lib/utils'

interface LuckyShopProductCardSkeletonProps {
  className?: string
}

export function LuckyShopProductCardSkeleton({ className }: LuckyShopProductCardSkeletonProps) {
  return (
    <div
      className={cn(
        'bg-[#1A1A2E] rounded-xl border border-[#C5A572]/10 overflow-hidden',
        className
      )}
    >
      {/* 이미지 스켈레톤 */}
      <Skeleton className="aspect-square w-full bg-[#252540]" />

      {/* 정보 스켈레톤 */}
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-full bg-[#252540]" />
        <Skeleton className="h-4 w-2/3 bg-[#252540]" />
        <div className="flex justify-between items-center">
          <Skeleton className="h-5 w-20 bg-[#252540]" />
          <Skeleton className="h-4 w-12 bg-[#252540]" />
        </div>
        <div className="flex gap-1">
          <Skeleton className="h-4 w-12 bg-[#252540]" />
          <Skeleton className="h-4 w-10 bg-[#252540]" />
        </div>
      </div>
    </div>
  )
}

export default LuckyShopProductCardSkeleton
