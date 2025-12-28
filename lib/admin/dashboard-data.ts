import { DailyStats } from '@/types/admin'
import { createServiceRoleClient } from '@/lib/supabase/storage'

// ============================================================================
// 타입 정의
// ============================================================================

export interface CoreStatsRPC {
  total_users: number
  total_payments: number
  total_revenue: number
  average_rating: number
  today: { new_users: number; completed_reports: number }
  reports: { total: number; pending: number; completed: number }
}

export interface ContentStatsRPC {
  blog_posts: { total: number; published: number }
  external_reviews: {
    total: number
    pending: number
    manual_review: number
    approved: number
    rejected: number
  }
  categories: { total: number; active: number }
  popups: { total: number; active: number }
  questions: { total: number; active: number }
}

export interface ProductClickStats {
  today_total: number
  today_report: number
  today_lucky_shop: number
  yesterday_total: number
  week_total: number
}

// ============================================================================
// 캐시
// ============================================================================

let cachedCoreStats: CoreStatsRPC | null = null

// ============================================================================
// 데이터 페칭 함수
// ============================================================================

export async function getCoreStatsRPC(): Promise<CoreStatsRPC> {
  if (cachedCoreStats) return cachedCoreStats

  const supabase = await createServiceRoleClient()
  const { data, error } = await supabase.rpc('get_dashboard_core_stats')

  if (error) {
    console.error('get_dashboard_core_stats error:', error)
    return {
      total_users: 0,
      total_payments: 0,
      total_revenue: 0,
      average_rating: 0,
      today: { new_users: 0, completed_reports: 0 },
      reports: { total: 0, pending: 0, completed: 0 },
    }
  }

  cachedCoreStats = data as CoreStatsRPC
  return cachedCoreStats
}

export async function getContentStats(): Promise<ContentStatsRPC> {
  const supabase = await createServiceRoleClient()
  const { data, error } = await supabase.rpc('get_dashboard_content_stats')

  if (error) {
    console.error('get_dashboard_content_stats error:', error)
    return {
      blog_posts: { total: 0, published: 0 },
      external_reviews: { total: 0, pending: 0, manual_review: 0, approved: 0, rejected: 0 },
      categories: { total: 0, active: 0 },
      popups: { total: 0, active: 0 },
      questions: { total: 0, active: 0 },
    }
  }

  return data as ContentStatsRPC
}

export async function getDailyStats(): Promise<DailyStats[]> {
  const supabase = await createServiceRoleClient()
  const { data, error } = await supabase.rpc('get_dashboard_daily_stats', { days_count: 7 })

  if (error) {
    console.error('get_dashboard_daily_stats error:', error)
    return []
  }

  return (data as DailyStats[]) || []
}

export async function getProductClickStats(): Promise<ProductClickStats> {
  const supabase = await createServiceRoleClient()

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayStr = today.toISOString()

  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString()

  const weekAgo = new Date(today)
  weekAgo.setDate(weekAgo.getDate() - 7)
  const weekAgoStr = weekAgo.toISOString()

  try {
    const [todayTotal, todayReport, todayLuckyShop, yesterdayTotal, weekTotal] = await Promise.all([
      supabase.from('product_click_logs').select('*', { count: 'exact', head: true }).gte('clicked_at', todayStr),
      supabase.from('product_click_logs').select('*', { count: 'exact', head: true }).gte('clicked_at', todayStr).eq('source', 'report'),
      supabase.from('product_click_logs').select('*', { count: 'exact', head: true }).gte('clicked_at', todayStr).eq('source', 'lucky_shop'),
      supabase.from('product_click_logs').select('*', { count: 'exact', head: true }).gte('clicked_at', yesterdayStr).lt('clicked_at', todayStr),
      supabase.from('product_click_logs').select('*', { count: 'exact', head: true }).gte('clicked_at', weekAgoStr),
    ])

    return {
      today_total: todayTotal.count || 0,
      today_report: todayReport.count || 0,
      today_lucky_shop: todayLuckyShop.count || 0,
      yesterday_total: yesterdayTotal.count || 0,
      week_total: weekTotal.count || 0,
    }
  } catch (error) {
    console.error('getProductClickStats error:', error)
    return { today_total: 0, today_report: 0, today_lucky_shop: 0, yesterday_total: 0, week_total: 0 }
  }
}
