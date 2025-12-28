'use client'

/**
 * ProductDetailModal 컴포넌트
 *
 * 기프티콘 상품 상세 정보 모달 (럭키베리 다크 테마)
 */

import Image from 'next/image'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui-base/dialog'
import { Button } from '@/components/ui-base/button'
import { Gift, Clock, MapPin, Coins, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ProductDetailModalProps } from '@/types/giftshop'

export function ProductDetailModal({
  product,
  open,
  onOpenChange,
  userBalance,
  onExchange,
  isExchanging = false,
}: ProductDetailModalProps) {
  if (!product) {
    return null
  }

  const canAfford = userBalance >= product.pointCost
  const remainingBalance = userBalance - product.pointCost

  const handleExchange = () => {
    if (canAfford && !isExchanging) {
      onExchange(product)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent variant="dark" className="p-0 overflow-hidden max-w-[340px] sm:max-w-[400px]">
        <DialogHeader className="sr-only">
          <DialogTitle>상품 상세 정보</DialogTitle>
          <DialogDescription>
            {product.goodsName} 상품의 상세 정보입니다.
          </DialogDescription>
        </DialogHeader>

        {/* 상품 이미지 */}
        <div className="relative aspect-square bg-[#0D0D1A]">
          {product.goodsImgB ? (
            <Image
              src={product.goodsImgB}
              alt={product.goodsName}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 400px"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Gift className="size-16 text-[#9B9BAB]" />
            </div>
          )}
          {/* 브랜드 뱃지 */}
          <div className="absolute top-3 left-3">
            <span className="text-xs text-[#F5EFE6] bg-black/70 px-2 py-1 rounded">
              {product.goodsComName}
            </span>
          </div>
        </div>

        {/* 상품 정보 */}
        <div className="p-4 space-y-4">
          {/* 상품명 */}
          <div>
            <h3 className="text-lg font-bold text-[#F5EFE6]">{product.goodsName}</h3>
          </div>

          {/* 가격 정보 */}
          <div className="p-3 bg-[#0D0D1A] rounded-lg border border-[#C5A572]/20">
            <p className="text-xs text-[#9B9BAB] mb-1">필요 포인트</p>
            <p className="text-2xl font-bold text-[#C5A572]">
              {product.pointCost.toLocaleString()}
              <span className="text-sm ml-0.5">P</span>
            </p>
          </div>

          {/* 구분선 */}
          <div className="h-px bg-[#C5A572]/20" />

          {/* 상세 정보 */}
          <div className="space-y-3">
            {/* 상품 설명 */}
            {product.description && (
              <div className="flex gap-3">
                <AlertCircle className="size-4 text-[#C5A572] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#9B9BAB] mb-0.5">상품 설명</p>
                  <p className="text-sm text-[#F5EFE6]">{product.description}</p>
                </div>
              </div>
            )}

            {/* 유효기간 */}
            {product.validDays && (
              <div className="flex gap-3">
                <Clock className="size-4 text-[#C5A572] flex-shrink-0" />
                <div>
                  <p className="text-xs text-[#9B9BAB] mb-0.5">유효기간</p>
                  <p className="text-sm text-[#F5EFE6]">
                    발급일로부터 <span className="font-medium text-[#D4B896]">{product.validDays}일</span>
                  </p>
                </div>
              </div>
            )}

            {/* 사용처 */}
            {product.usageInfo && (
              <div className="flex gap-3">
                <MapPin className="size-4 text-[#C5A572] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#9B9BAB] mb-0.5">사용처</p>
                  <p className="text-sm text-[#F5EFE6]">{product.usageInfo}</p>
                </div>
              </div>
            )}
          </div>

          {/* 구분선 */}
          <div className="h-px bg-[#C5A572]/20" />

          {/* 포인트 잔액 정보 */}
          <div className="p-3 bg-[#0D0D1A] rounded-lg border border-[#C5A572]/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#9B9BAB] flex items-center gap-2">
                <Coins className="size-4 text-[#C5A572]" />
                보유 포인트
              </span>
              <span className="font-medium text-[#F5EFE6]">
                {userBalance.toLocaleString()}P
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#9B9BAB]">교환 후 잔액</span>
              <span
                className={cn(
                  'font-medium',
                  canAfford ? 'text-[#C5A572]' : 'text-red-400'
                )}
              >
                {canAfford
                  ? `${remainingBalance.toLocaleString()}P`
                  : '포인트 부족'}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter className="p-4 pt-0 gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isExchanging}
            className="flex-1 border-[#C5A572]/30 text-[#9B9BAB] hover:text-[#F5EFE6] hover:bg-[#252540]"
          >
            취소
          </Button>
          <Button
            onClick={handleExchange}
            disabled={!canAfford || isExchanging}
            className={cn(
              'flex-1',
              canAfford
                ? 'bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#0D0D1A] hover:opacity-90'
                : 'bg-[#2D2D44] text-[#9B9BAB] cursor-not-allowed'
            )}
          >
            {isExchanging ? (
              <>
                <span className="animate-spin mr-2">
                  <svg className="size-4" fill="none" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                </span>
                교환 중...
              </>
            ) : canAfford ? (
              '교환하기'
            ) : (
              '포인트 부족'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ProductDetailModal
