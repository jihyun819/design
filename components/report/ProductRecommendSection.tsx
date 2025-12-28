'use client'

import Image from 'next/image'
import { ShopRecommendation } from '@/types/report'
import { ExternalLink } from 'lucide-react'
import { trackProductClick, type ProductClickData } from '@/lib/tracking/product-click'

interface ProductRecommendSectionProps {
  recommendations: ShopRecommendation[]
  reportId?: string // 클릭 추적용
}

// 오행별 색상
const OHAENG_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  '목': { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/30' },
  '화': { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/30' },
  '토': { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/30' },
  '금': { bg: 'bg-slate-300/10', text: 'text-slate-300', border: 'border-slate-300/30' },
  '수': { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30' },
}

export default function ProductRecommendSection({ recommendations, reportId }: ProductRecommendSectionProps) {
  if (!recommendations || recommendations.length === 0) return null

  // 상품 클릭 핸들러
  const handleProductClick = (product: ShopRecommendation) => {
    const clickData: ProductClickData = {
      product_id: product.product_id,
      product_name: product.product_name,
      product_price: product.price,
      ohaeng_match: product.ohaeng_match,
      source: 'report',
      source_id: reportId,
      affiliate_url: product.affiliate_url,
    }
    trackProductClick(clickData, true)
  }

  // 매칭 점수로 정렬
  const sortedRecommendations = [...recommendations].sort((a, b) => b.match_score - a.match_score)

  // 가격 포맷
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price)
  }

  // 매칭 점수를 퍼센트로 변환
  const getMatchPercentage = (score: number) => Math.round(score * 100)

  return (
    <div className="card-mystic overflow-hidden">
      {/* 헤더 */}
      <div className="px-6 py-4 bg-gradient-to-r from-[#1A1A2E] via-[#2D2D44] to-[#1A1A2E]">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-[#C5A572]/20 to-[#D4B896]/10 flex items-center justify-center border border-[#C5A572]/30">
            <span className="text-lg">🛍️</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#F5EFE6] font-serif">
              사주 맞춤 상품 추천
            </h2>
            <p className="text-xs text-[#9B9BAB]">오행 균형에 도움이 되는 아이템</p>
          </div>
        </div>
      </div>

      <div className="divider-gold" />

      {/* 상품 카드 리스트 */}
      <div className="p-4 space-y-3">
        {sortedRecommendations.map((product, index) => {
          const ohaengStyle = OHAENG_COLORS[product.ohaeng_match] || {
            bg: 'bg-[#C5A572]/10',
            text: 'text-[#D4B896]',
            border: 'border-[#C5A572]/30'
          }

          return (
            <div
              key={product.product_id || index}
              className="relative rounded-xl overflow-hidden bg-[#1A1A2E] border border-[#C5A572]/20 hover:border-[#C5A572]/40 transition-all duration-300"
            >
              <div className="flex gap-4 p-4">
                {/* 상품 이미지 */}
                <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-[#2D2D44] border border-[#C5A572]/10">
                  {product.image_url ? (
                    <Image
                      src={product.image_url}
                      alt={product.product_name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">
                      🎁
                    </div>
                  )}

                  {/* 매칭 점수 배지 */}
                  <div className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-[#C5A572] rounded-full">
                    <span className="text-[10px] font-bold text-[#0F0F1A]">
                      {getMatchPercentage(product.match_score)}%
                    </span>
                  </div>
                </div>

                {/* 상품 정보 */}
                <div className="flex-1 min-w-0">
                  {/* 오행 매칭 태그 */}
                  {product.ohaeng_match && (
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${ohaengStyle.bg} ${ohaengStyle.text} ${ohaengStyle.border} border mb-1.5`}>
                      {product.ohaeng_match} 기운
                    </span>
                  )}

                  {/* 상품명 */}
                  <h3 className="text-sm font-medium text-[#F5EFE6] line-clamp-2 mb-1">
                    {product.product_name}
                  </h3>

                  {/* 매칭 이유 */}
                  {product.match_reason && (
                    <p className="text-xs text-[#9B9BAB] line-clamp-2 mb-2">
                      {product.match_reason}
                    </p>
                  )}

                  {/* 가격 */}
                  {product.price > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold text-[#D4B896]">
                        {formatPrice(product.price)}원
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleProductClick(product)
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#C5A572]/20 text-[#D4B896] text-xs font-medium hover:bg-[#C5A572]/30 transition-colors"
                      >
                        <span>보러가기</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* 하단 안내 */}
      <div className="px-4 pb-4">
        <div className="bg-[#2D2D44]/50 rounded-lg px-4 py-3">
          <p className="text-xs text-[#9B9BAB] text-center">
            사주 분석을 기반으로 추천된 상품입니다
          </p>
        </div>
      </div>
    </div>
  )
}
