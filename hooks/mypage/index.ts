// ============================================================================
// MyPage Hooks - Clean Architecture
// ============================================================================

// useAuth: 인증 상태 + 보고서 조회 (한 번의 API 호출로 처리)
export { useAuth } from './useAuth'
export type { UseAuthOptions, UseAuthReturn } from './useAuth'

// useReports: 보고서 독립 조회 (필요 시 사용)
export { useReports } from './useReports'
export type { UseReportsOptions, UseReportsReturn } from './useReports'

// usePointBalance: 포인트 잔액 조회
export { usePointBalance } from './usePointBalance'
export type { UsePointBalanceOptions, UsePointBalanceReturn } from './usePointBalance'

// useLogout: 로그아웃 처리 (Supabase + NextAuth)
export { useLogout } from './useLogout'
export type { UseLogoutOptions, UseLogoutReturn } from './useLogout'
