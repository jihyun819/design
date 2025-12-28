/**
 * Analytics Types
 *
 * 관리자 대시보드 통계 관련 타입
 */

export interface DailyStats {
  date: string
  payments: number
  reports_completed: number
  new_users: number
  revenue: number
}

export interface AnalyticsSummary {
  total_users: number
  total_payments: number
  total_revenue: number
  total_reports: number
  pending_reports: number
  average_rating: number
  daily_stats: DailyStats[]
}
