'use client'

import Image from 'next/image'
import { Gift, Eye } from 'lucide-react'
import type { GiftProduct } from '@/types/giftshop'

export interface GiftProductCardProps {
  product: GiftProduct
  userBalance: number
  onViewDetail: () => void
  onExchange: () => void
}

/**
 * 기프티콘 상품 카드 (다크 테마)
 */
export function GiftProductCard({
  product,
  userBalance,
  onViewDetail,
  onExchange,
}: GiftProductCardProps) {
  const canAfford = userBalance >= product.pointCost

  return (
    <div
      className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 overflow-hidden hover:border-[#C5A572]/40 transition-all duration-300 group cursor-pointer"
      onClick={onViewDetail}
    >
      {/* 상품 이미지 */}
      <div className="aspect-square bg-[#0D0D1A] relative">
        {product.goodsImgB ? (
          <Image
            src={product.goodsImgB}
            alt={product.goodsName}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, 200px"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Gift className="size-10 text-[#9B9BAB]" />
          </div>
        )}

        {/* 호버 오버레이 */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex items-center gap-1 text-xs text-white bg-[#C5A572] px-3 py-1.5 rounded-full">
            <Eye className="size-3" />
            상세보기
          </div>
        </div>

        {/* 브랜드 뱃지 */}
        <div className="absolute top-2 left-2">
          <span className="text-[10px] text-[#F5EFE6] bg-black/60 px-2 py-0.5 rounded">
            {product.goodsComName}
          </span>
        </div>
      </div>

      {/* 상품 정보 */}
      <div className="p-3">
        <h3 className="font-medium text-xs text-[#F5EFE6] mb-2 line-clamp-2 min-h-[2rem]">
          {product.goodsName}
        </h3>
        <div className="text-right">
          <p className="text-sm font-bold text-[#C5A572]">
            {product.pointCost.toLocaleString()}
            <span className="text-xs ml-0.5">P</span>
          </p>
        </div>

        {/* 교환 버튼 */}
        <button
          className={`w-full mt-3 py-2 rounded-lg text-xs font-medium transition-colors ${
            canAfford
              ? 'bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#0D0D1A] hover:opacity-90'
              : 'bg-[#2D2D44] text-[#9B9BAB] cursor-not-allowed'
          }`}
          onClick={(e) => {
            e.stopPropagation()
            if (canAfford) onExchange()
          }}
          disabled={!canAfford}
        >
          {canAfford ? '교환하기' : '포인트 부족'}
        </button>
      </div>
    </div>
  )
}
