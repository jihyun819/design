'use client'

import { useState } from 'react'
import type { GiftshopFilterState, GiftCategory } from '@/types/giftshop'

const DEFAULT_FILTERS: GiftshopFilterState = {
  searchQuery: '',
  category: 'convenience',
  priceRange: 'all',
  sortBy: 'popular',
}

export interface UseGiftshopFiltersReturn {
  filters: GiftshopFilterState
  setFilters: React.Dispatch<React.SetStateAction<GiftshopFilterState>>
  setSearchQuery: (query: string) => void
  setCategory: (category: GiftCategory) => void
  resetFilters: () => void
}

/**
 * 기프티샵 필터 상태 관리 훅
 */
export function useGiftshopFilters(): UseGiftshopFiltersReturn {
  const [filters, setFilters] = useState<GiftshopFilterState>(DEFAULT_FILTERS)

  const setSearchQuery = (query: string) => {
    setFilters((prev) => ({ ...prev, searchQuery: query }))
  }

  const setCategory = (category: GiftCategory) => {
    setFilters((prev) => ({ ...prev, category }))
  }

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS)
  }

  return {
    filters,
    setFilters,
    setSearchQuery,
    setCategory,
    resetFilters,
  }
}

export { DEFAULT_FILTERS }
