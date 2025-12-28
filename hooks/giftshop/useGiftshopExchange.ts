'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import type { GiftProduct } from '@/types/giftshop'

export interface UseGiftshopExchangeOptions {
  balance: number
  setBalance: (balance: number) => void
}

export interface UseGiftshopExchangeReturn {
  exchangeProduct: GiftProduct | null
  setExchangeProduct: (product: GiftProduct | null) => void
  phoneNumber: string
  setPhoneNumber: (phone: string) => void
  exchanging: boolean
  handleOpenExchange: (product: GiftProduct) => void
  handleExchange: () => Promise<void>
}

/**
 * 기프티샵 교환 로직 관리 훅
 */
export function useGiftshopExchange({
  balance,
  setBalance,
}: UseGiftshopExchangeOptions): UseGiftshopExchangeReturn {
  const [exchangeProduct, setExchangeProduct] = useState<GiftProduct | null>(null)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [exchanging, setExchanging] = useState(false)

  // 교환 다이얼로그 열기
  const handleOpenExchange = (product: GiftProduct) => {
    if (balance < product.pointCost) {
      toast.error('포인트가 부족합니다')
      return
    }
    setExchangeProduct(product)
    setPhoneNumber('')
  }

  // 교환 실행
  const handleExchange = async () => {
    if (!exchangeProduct) return

    // 전화번호 검증
    const phoneRegex = /^01[0-9]{8,9}$/
    if (!phoneRegex.test(phoneNumber)) {
      toast.error('올바른 전화번호 형식이 아닙니다 (예: 01012345678)')
      return
    }

    setExchanging(true)

    try {
      const res = await fetch('/api/points/exchange', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goods_code: exchangeProduct.goodsCode,
          goods_name: exchangeProduct.goodsName,
          point_cost: exchangeProduct.pointCost,
          phone_number: phoneNumber,
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.error || '교환에 실패했습니다')
      }

      toast.success('기프티콘이 발송되었습니다! 문자 메시지를 확인해주세요.')
      setBalance(data.new_balance)
      setExchangeProduct(null)
      setPhoneNumber('')
    } catch (error) {
      console.error('Exchange error:', error)
      toast.error(error instanceof Error ? error.message : '교환에 실패했습니다')
    } finally {
      setExchanging(false)
    }
  }

  return {
    exchangeProduct,
    setExchangeProduct,
    phoneNumber,
    setPhoneNumber: (phone: string) => setPhoneNumber(phone.replace(/[^0-9]/g, '')),
    exchanging,
    handleOpenExchange,
    handleExchange,
  }
}
