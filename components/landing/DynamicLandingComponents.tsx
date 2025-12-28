/**
 * Dynamic Landing Components
 *
 * 클라이언트 사이드에서만 로드되어야 하는 랜딩 페이지 컴포넌트들
 * - PromotionPopup: localStorage 사용 (서버에서 실행 불가)
 * - FloatingBanner: 클라이언트 사이드 타이머 사용
 *
 * next/dynamic 대신 직접 import하여 webpack 청크 로딩 이슈 방지
 * @see https://github.com/vercel/next.js/issues/61995
 */

'use client'

// next/dynamic의 webpack 청크 로딩 이슈를 피하기 위해 직접 import
// SSR에서는 이 컴포넌트 자체가 'use client'이므로 클라이언트에서만 렌더링됨
export { PromotionPopup } from './PromotionPopup'
export { FloatingBanner } from './FloatingBanner'
