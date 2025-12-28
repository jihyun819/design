'use client'

import { useState, useCallback, useEffect } from 'react'
import type { GiftProduct } from '@/types/giftshop'

export interface UseGiftshopModalsOptions {
  isAuthLoading: boolean
  isLoggedIn: boolean
  setExchangeProduct: (product: GiftProduct | null) => void
  setPhoneNumber: (phone: string) => void
}

export interface UseGiftshopModalsReturn {
  // 상세 모달
  detailProduct: GiftProduct | null
  detailOpen: boolean
  handleViewDetail: (product: GiftProduct) => void
  handleCloseDetail: () => void
  handleExchangeFromDetail: (product: GiftProduct) => void
  // 인터스티셜 광고
  showAdPopup: boolean
  adViewed: boolean
  handleCloseAdPopup: () => void
}

/**
 * 기프티샵 모달 상태 관리 훅
 * - 상세 모달
 * - 인터스티셜 광고 팝업
 */
export function useGiftshopModals({
  isAuthLoading,
  isLoggedIn,
  setExchangeProduct,
  setPhoneNumber,
}: UseGiftshopModalsOptions): UseGiftshopModalsReturn {
  // 상세 모달 상태
  const [detailProduct, setDetailProduct] = useState<GiftProduct | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  // 인터스티셜 광고 팝업 상태
  const [showAdPopup, setShowAdPopup] = useState(false)
  const [adViewed, setAdViewed] = useState(false)

  // 인터스티셜 광고 팝업 표시 (세션당 1회)
  useEffect(() => {
    if (isAuthLoading || !isLoggedIn) return

    const hasViewedAd = sessionStorage.getItem('giftshop_ad_viewed')
    if (!hasViewedAd) {
      setShowAdPopup(true)
    } else {
      setAdViewed(true)
    }
  }, [isAuthLoading, isLoggedIn])

  // 광고 팝업 닫기
  const handleCloseAdPopup = useCallback(() => {
    setShowAdPopup(false)
    setAdViewed(true)
    sessionStorage.setItem('giftshop_ad_viewed', 'true')
  }, [])

  // 상품 상세 보기
  const handleViewDetail = useCallback((product: GiftProduct) => {
    setDetailProduct(product)
    setDetailOpen(true)
  }, [])

  // 상세 모달 닫기
  const handleCloseDetail = useCallback(() => {
    setDetailOpen(false)
    setDetailProduct(null)
  }, [])

  // 상세 모달에서 교환 버튼 클릭
  const handleExchangeFromDetail = useCallback((product: GiftProduct) => {
    setDetailOpen(false)
    setDetailProduct(null)
    // 약간의 딜레이 후 교환 다이얼로그 열기 (모달 전환 애니메이션)
    setTimeout(() => {
      setExchangeProduct(product)
      setPhoneNumber('')
    }, 100)
  }, [setExchangeProduct, setPhoneNumber])

  return {
    detailProduct,
    detailOpen,
    handleViewDetail,
    handleCloseDetail,
    handleExchangeFromDetail,
    showAdPopup,
    adViewed,
    handleCloseAdPopup,
  }
}
