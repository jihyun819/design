'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { createClientSupabaseClient } from '@/lib/supabase/client'
import { PRODUCT_NAMES } from '@/constants/products'
import { buildCheckoutUrl } from '@/lib/payment/url'

interface UsePurchaseOptions {
  /** 할인된 가격 */
  discountedPrice: number
  /** 상품 ID (필수) */
  productId: string
  /** 주문명 (기본값: 상품명에서 자동 설정) */
  orderName?: string
}

interface UsePurchaseReturn {
  /** 결제 페이지로 이동하는 함수 */
  handlePurchase: () => Promise<void>
  /** 로딩 상태 */
  loading: boolean
}

/**
 * 결제 플로우를 처리하는 커스텀 훅
 *
 * 인증 상태를 확인하고 적절한 결제 페이지로 리다이렉트합니다.
 * - NextAuth 세션 (네이버): 직접 결제 페이지로
 * - Supabase Auth (구글, 카카오): 직접 결제 페이지로
 * - 비로그인: 로그인 페이지로 (결제 페이지 redirect 포함)
 *
 * @example
 * const { handlePurchase, loading } = usePurchase({
 *   discountedPrice: 29000
 * })
 */
export function usePurchase({
  discountedPrice,
  productId,
  orderName,
}: UsePurchaseOptions): UsePurchaseReturn {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const { data: nextAuthSession } = useSession()

  // 주문명 결정: 전달된 값 > 상품명 > 기본값
  const resolvedOrderName = orderName
    || PRODUCT_NAMES[productId as keyof typeof PRODUCT_NAMES]
    || '럭키베리 사주 운세 보고서'

  const handlePurchase = async () => {
    try {
      setLoading(true)

      const checkoutUrl = buildCheckoutUrl({
        productId,
        amount: discountedPrice,
        orderName: resolvedOrderName,
      })

      // NextAuth 세션 체크 (네이버)
      if (nextAuthSession?.user) {
        router.push(checkoutUrl)
        return
      }

      // Supabase Auth 세션 체크 (구글, 카카오, 테스트 계정)
      const supabase = createClientSupabaseClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        // 로그인하지 않은 경우 로그인 페이지로 이동
        router.push(`/login?redirect=${encodeURIComponent(checkoutUrl)}`)
        return
      }

      // 결제 페이지로 이동
      router.push(checkoutUrl)
    } catch (error) {
      console.error('Purchase error:', error)
      alert('결제 페이지로 이동 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return { handlePurchase, loading }
}
