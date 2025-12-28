'use client'

/**
 * LuckyShopProductCard 컴포넌트
 *
 * 럭키상점 상품 카드 (오행 기반)
 * - 오행별 색상 배지
 * - 핫딜 표시
 * - 외부 제휴 링크 연결
 */

import Image from 'next/image'
import { ExternalLink, Flame, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import { OHAENG_INFO, type LuckyShopProduct } from '@/types/lucky-shop'
import { trackProductClick, type ProductClickData } from '@/lib/tracking/product-click'

interface LuckyShopProductCardProps {
  product: LuckyShopProduct
  className?: string
}

export function LuckyShopProductCard({ product, className }: LuckyShopProductCardProps) {
  const ohaengInfo = OHAENG_INFO[product.ohaeng]

  const handleClick = () => {
    if (product.affiliate_url) {
      // 클릭 추적 후 링크 이동
      const clickData: ProductClickData = {
        product_id: product.product_id,
        product_name: product.product_name,
        product_price: product.price,
        ohaeng_match: product.ohaeng,
        source: 'lucky_shop',
        affiliate_url: product.affiliate_url,
      }
      trackProductClick(clickData, true)
    }
  }

  return (
    <div
      onClick={handleClick}
      className={cn(
        'group relative bg-[#1A1A2E] rounded-xl border overflow-hidden transition-all duration-300 cursor-pointer',
        'hover:shadow-lg hover:-translate-y-0.5',
        // 오행별 테두리 색상
        product.ohaeng === '목' && 'border-green-500/20 hover:border-green-500/40 hover:shadow-green-500/10',
        product.ohaeng === '화' && 'border-red-500/20 hover:border-red-500/40 hover:shadow-red-500/10',
        product.ohaeng === '토' && 'border-yellow-500/20 hover:border-yellow-500/40 hover:shadow-yellow-500/10',
        product.ohaeng === '금' && 'border-gray-300/20 hover:border-gray-300/40 hover:shadow-gray-300/10',
        product.ohaeng === '수' && 'border-blue-500/20 hover:border-blue-500/40 hover:shadow-blue-500/10',
        className
      )}
    >
      {/* 상품 이미지 */}
      <div className="aspect-square bg-[#0D0D1A] relative overflow-hidden">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.product_name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, 200px"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl opacity-50">{ohaengInfo.icon}</span>
          </div>
        )}

        {/* 오버레이 - 호버 시 */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex items-center gap-1.5 text-xs text-white bg-[#C5A572] px-3 py-1.5 rounded-full">
            <ExternalLink className="size-3" />
            상품 보기
          </div>
        </div>

        {/* 오행 배지 (좌상단) */}
        <div className="absolute top-2 left-2">
          <span
            className={cn(
              'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium',
              product.ohaeng === '목' && 'bg-green-500/90 text-white',
              product.ohaeng === '화' && 'bg-red-500/90 text-white',
              product.ohaeng === '토' && 'bg-yellow-500/90 text-gray-900',
              product.ohaeng === '금' && 'bg-gray-200/90 text-gray-900',
              product.ohaeng === '수' && 'bg-blue-500/90 text-white'
            )}
          >
            <span>{ohaengInfo.icon}</span>
            <span>{ohaengInfo.name}</span>
          </span>
        </div>

        {/* 핫딜 배지 (우상단) */}
        {product.is_hot_deal && (
          <div className="absolute top-2 right-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-gradient-to-r from-orange-500 to-red-500 text-white animate-pulse">
              <Flame className="size-3" />
              HOT
            </span>
          </div>
        )}

        {/* 트렌드 점수 (좌하단) - 점수가 높을 때만 표시 */}
        {product.trend_score >= 80 && (
          <div className="absolute bottom-2 left-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-black/70 text-[#C5A572]">
              <TrendingUp className="size-3" />
              인기
            </span>
          </div>
        )}
      </div>

      {/* 상품 정보 */}
      <div className="p-3">
        {/* 상품명 */}
        <h3 className="font-medium text-xs text-[#F5EFE6] mb-2 line-clamp-2 min-h-[2rem] group-hover:text-white transition-colors">
          {product.product_name}
        </h3>

        {/* 가격 */}
        <div className="flex items-baseline justify-between">
          <p className="text-sm font-bold text-[#C5A572]">
            {product.price.toLocaleString()}
            <span className="text-xs ml-0.5">원</span>
          </p>

          {/* 카테고리 태그 */}
          {product.category && (
            <span className="text-[10px] text-[#9B9BAB] bg-[#252540] px-1.5 py-0.5 rounded">
              {product.category}
            </span>
          )}
        </div>

        {/* 오행 키워드 */}
        <div className="mt-2 flex flex-wrap gap-1">
          {ohaengInfo.keywords.slice(0, 2).map((keyword) => (
            <span
              key={keyword}
              className={cn(
                'text-[10px] px-1.5 py-0.5 rounded',
                product.ohaeng === '목' && 'bg-green-500/10 text-green-400',
                product.ohaeng === '화' && 'bg-red-500/10 text-red-400',
                product.ohaeng === '토' && 'bg-yellow-500/10 text-yellow-400',
                product.ohaeng === '금' && 'bg-gray-300/10 text-gray-300',
                product.ohaeng === '수' && 'bg-blue-500/10 text-blue-400'
              )}
            >
              #{keyword}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default LuckyShopProductCard
