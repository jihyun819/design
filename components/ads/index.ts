/**
 * Ads Components
 *
 * 광고 관련 컴포넌트 모듈
 *
 * 광고 배치 전략:
 * - DesktopSidebarAd: 데스크톱 좌측 사이드바 (1024px+, 전역)
 * - BlogInArticleAd: 블로그 본문 중간 (336x280)
 * - BlogBottomAd: 블로그 하단 가로형 (반응형)
 * - InterstitialAdPopup: 기프트샵 진입 시 팝업 (336x280)
 *
 * 자동 광고(Auto Ads)는 비활성화하고 수동 배치만 사용
 * UX를 해치지 않는 위치에만 광고 배치
 */

export { AdSenseScript } from './AdSenseScript'
export { DesktopSidebarAd } from './DesktopSidebarAd'
export { BlogInArticleAd } from './BlogInArticleAd'
export { BlogBottomAd } from './BlogBottomAd'
