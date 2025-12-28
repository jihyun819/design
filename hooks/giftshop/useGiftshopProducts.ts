'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { useInView } from 'react-intersection-observer'
import { toast } from 'sonner'
import type { GiftProduct, GiftshopFilterState } from '@/types/giftshop'
import { isInPriceRange } from '@/types/giftshop'

export interface UseGiftshopProductsOptions {
  isAuthLoading: boolean
  isLoggedIn: boolean
  filters: GiftshopFilterState
}

export interface UseGiftshopProductsReturn {
  products: GiftProduct[]
  sortedProducts: GiftProduct[]
  loading: boolean
  loadingMore: boolean
  hasMore: boolean
  totalCount: number
  loadingProgress: number
  loadMoreRef: (node?: Element | null) => void
}

/**
 * 기프티샵 상품 목록 + 무한스크롤 관리 훅
 */
export function useGiftshopProducts({
  isAuthLoading,
  isLoggedIn,
  filters,
}: UseGiftshopProductsOptions): UseGiftshopProductsReturn {
  const [products, setProducts] = useState<GiftProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [loadingProgress, setLoadingProgress] = useState(0)

  // 무한 스크롤용 Intersection Observer
  const { ref: loadMoreRef, inView } = useInView({
    threshold: 0.1,
    rootMargin: '100px',
  })

  // 필터 변경 감지
  const prevFiltersRef = useRef(filters)

  // 상품 목록 조회 함수
  const fetchProducts = useCallback(async (pageNum: number, reset = false) => {
    if (reset) {
      setLoading(true)
      setLoadingProgress(10)
    } else {
      setLoadingMore(true)
    }

    try {
      const params = new URLSearchParams({
        page: pageNum.toString(),
        limit: '20',
        category: filters.category,
        search: filters.searchQuery,
      })

      setLoadingProgress(30)

      const productsRes = await fetch(`/api/giftshop/products?${params}`)
      if (!productsRes.ok) {
        throw new Error('상품 목록 조회 실패')
      }

      setLoadingProgress(70)

      const data = await productsRes.json()
      const newProducts = data.products || []
      const pagination = data.pagination

      if (reset) {
        setProducts(newProducts)
      } else {
        setProducts((prev) => [...prev, ...newProducts])
      }

      setHasMore(pagination?.hasMore ?? false)
      setTotalCount(pagination?.totalCount ?? 0)
      setPage(pageNum)
      setLoadingProgress(100)
    } catch (error) {
      console.error('Fetch products error:', error)
      toast.error('상품 목록을 불러오는데 실패했습니다')
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [filters.category, filters.searchQuery])

  // 초기 상품 로드 및 필터 변경 시 리셋
  useEffect(() => {
    if (isAuthLoading || !isLoggedIn) {
      setLoading(false)
      return
    }

    const filtersChanged =
      prevFiltersRef.current.category !== filters.category ||
      prevFiltersRef.current.searchQuery !== filters.searchQuery

    if (filtersChanged) {
      prevFiltersRef.current = filters
      setProducts([])
      setPage(1)
      setHasMore(true)
      fetchProducts(1, true)
    } else if (products.length === 0) {
      fetchProducts(1, true)
    }
  }, [isAuthLoading, isLoggedIn, filters, fetchProducts, products.length])

  // 무한 스크롤: 하단 감지 시 추가 로드
  useEffect(() => {
    if (inView && hasMore && !loading && !loadingMore && isLoggedIn) {
      fetchProducts(page + 1)
    }
  }, [inView, hasMore, loading, loadingMore, page, fetchProducts, isLoggedIn])

  // 정렬된 상품 목록
  const sortedProducts = useMemo(() => {
    let result = [...products]

    // 가격대 필터
    if (filters.priceRange !== 'all') {
      result = result.filter((p) => isInPriceRange(p.pointCost, filters.priceRange))
    }

    // 정렬
    switch (filters.sortBy) {
      case 'price_asc':
        result.sort((a, b) => a.pointCost - b.pointCost)
        break
      case 'price_desc':
        result.sort((a, b) => b.pointCost - a.pointCost)
        break
      case 'popular':
      default:
        break
    }

    return result
  }, [products, filters.priceRange, filters.sortBy])

  return {
    products,
    sortedProducts,
    loading,
    loadingMore,
    hasMore,
    totalCount,
    loadingProgress,
    loadMoreRef,
  }
}
