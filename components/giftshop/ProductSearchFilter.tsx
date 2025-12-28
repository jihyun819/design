'use client'

/**
 * ProductSearchFilter 컴포넌트
 *
 * 기프티쇼 상품 검색 및 필터링 UI
 */

import React, { useState, useCallback, useEffect } from 'react'
import { Input } from '@/components/ui-base/input'
import { Button } from '@/components/ui-base/button'
import { Badge } from '@/components/ui-base/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui-base/select'
import { Search, X, SlidersHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import type {
  ProductSearchFilterProps,
  GiftshopFilterState,
  GiftCategory,
  PriceRange,
  SortOption,
} from '@/types/giftshop'
import {
  CATEGORY_LABELS,
  PRICE_RANGE_LABELS,
  SORT_OPTION_LABELS,
} from '@/types/giftshop'

const DEFAULT_FILTERS: GiftshopFilterState = {
  searchQuery: '',
  category: 'all',
  priceRange: 'all',
  sortBy: 'popular',
}

export function ProductSearchFilter({
  filters,
  onFiltersChange,
  productCount,
  className,
}: ProductSearchFilterProps) {
  const [localSearchQuery, setLocalSearchQuery] = useState(filters.searchQuery)

  // 디바운스된 검색 처리
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearchQuery !== filters.searchQuery) {
        onFiltersChange({ ...filters, searchQuery: localSearchQuery })
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [localSearchQuery, filters, onFiltersChange])

  // 필터가 기본값과 다른지 확인
  const hasActiveFilters =
    filters.searchQuery !== '' ||
    filters.category !== 'all' ||
    filters.priceRange !== 'all' ||
    filters.sortBy !== 'popular'

  // 카테고리 변경
  const handleCategoryChange = useCallback(
    (value: GiftCategory | null) => {
      if (value) {
        onFiltersChange({ ...filters, category: value })
      }
    },
    [filters, onFiltersChange]
  )

  // 가격대 변경
  const handlePriceRangeChange = useCallback(
    (value: PriceRange | null) => {
      if (value) {
        onFiltersChange({ ...filters, priceRange: value })
      }
    },
    [filters, onFiltersChange]
  )

  // 정렬 변경
  const handleSortChange = useCallback(
    (value: SortOption | null) => {
      if (value) {
        onFiltersChange({ ...filters, sortBy: value })
      }
    },
    [filters, onFiltersChange]
  )

  // 필터 초기화
  const handleReset = useCallback(() => {
    setLocalSearchQuery('')
    onFiltersChange(DEFAULT_FILTERS)
  }, [onFiltersChange])

  return (
    <div className={cn('space-y-4', className)}>
      {/* 검색 입력 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          type="text"
          placeholder="상품명 검색"
          value={localSearchQuery}
          onChange={(e) => setLocalSearchQuery(e.target.value)}
          className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-slate-400"
        />
        {localSearchQuery && (
          <button
            type="button"
            onClick={() => setLocalSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            aria-label="검색어 지우기"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 필터 및 정렬 */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* 카테고리 */}
        <Select value={filters.category} onValueChange={handleCategoryChange}>
          <SelectTrigger
            className="w-[140px] bg-white/10 border-white/20 text-white"
            aria-label="카테고리"
          >
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            <SelectValue placeholder="카테고리" />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(CATEGORY_LABELS) as GiftCategory[]).map((key) => (
              <SelectItem key={key} value={key}>
                {CATEGORY_LABELS[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* 가격대 */}
        <Select value={filters.priceRange} onValueChange={handlePriceRangeChange}>
          <SelectTrigger
            className="w-[150px] bg-white/10 border-white/20 text-white"
            aria-label="가격대"
          >
            <SelectValue placeholder="가격대" />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(PRICE_RANGE_LABELS) as PriceRange[]).map((key) => (
              <SelectItem key={key} value={key}>
                {PRICE_RANGE_LABELS[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* 정렬 */}
        <Select value={filters.sortBy} onValueChange={handleSortChange}>
          <SelectTrigger
            className="w-[130px] bg-white/10 border-white/20 text-white"
            aria-label="정렬"
          >
            <SelectValue placeholder="정렬" />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(SORT_OPTION_LABELS) as SortOption[]).map((key) => (
              <SelectItem key={key} value={key}>
                {SORT_OPTION_LABELS[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* 필터 초기화 */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="text-slate-300 hover:text-white"
            aria-label="필터 초기화"
          >
            <X className="w-4 h-4 mr-1" />
            필터 초기화
          </Button>
        )}

        {/* 상품 개수 */}
        {productCount !== undefined && (
          <span className="ml-auto text-sm text-slate-400">
            {productCount.toLocaleString()}개 상품
          </span>
        )}
      </div>

      {/* 활성 필터 뱃지 */}
      {(filters.category !== 'all' || filters.priceRange !== 'all') && (
        <div className="flex flex-wrap gap-2">
          {filters.category !== 'all' && (
            <Badge
              variant="secondary"
              className="bg-white/20 text-white hover:bg-white/30"
            >
              {CATEGORY_LABELS[filters.category]}
              <button
                type="button"
                onClick={() => handleCategoryChange('all')}
                className="ml-1 hover:text-red-300"
                aria-label={`${CATEGORY_LABELS[filters.category]} 필터 제거`}
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          {filters.priceRange !== 'all' && (
            <Badge
              variant="secondary"
              className="bg-white/20 text-white hover:bg-white/30"
            >
              {PRICE_RANGE_LABELS[filters.priceRange]}
              <button
                type="button"
                onClick={() => handlePriceRangeChange('all')}
                className="ml-1 hover:text-red-300"
                aria-label={`${PRICE_RANGE_LABELS[filters.priceRange]} 필터 제거`}
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}

export default ProductSearchFilter
