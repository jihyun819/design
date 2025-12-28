/**
 * 결제 URL 생성 유틸리티
 * usePurchase 훅과 FloatingBanner에서 공통으로 사용
 */

export interface CheckoutUrlParams {
  productId: string
  amount: number
  orderName: string
}

/**
 * 결제 체크아웃 URL을 생성합니다
 * @param params - productId, amount, orderName
 * @returns 체크아웃 페이지 URL 문자열
 */
export function buildCheckoutUrl(params: CheckoutUrlParams): string {
  const searchParams = new URLSearchParams({
    productId: params.productId,
    amount: params.amount.toString(),
    orderName: params.orderName,
  })
  return `/payment/checkout?${searchParams.toString()}`
}
