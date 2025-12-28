import { FloatingBannerForm } from '@/components/admin/FloatingBannerForm'
import { LandingStatsForm } from '@/components/admin/LandingStatsForm'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { FloatingBannerSettings, LandingStatsSettings } from '@/types/database'
import type { CategoryOptionWithPrice } from '@/components/admin/FloatingBannerForm'
import { SettingsTabs } from './settings-tabs'

// 기본 랜딩 통계값
const DEFAULT_LANDING_STATS: LandingStatsSettings = {
  total_users: 2847,
  average_rating: 4.8,
  satisfaction_rate: 97,
  remaining_slots: 73,
  total_slots: 500,
  purchased_count: 427,
  average_generation_time: '3분 42초',
  experience_years: 15,
}

async function getFloatingBannerSettings(): Promise<{
  settings: FloatingBannerSettings
  categories: CategoryOptionWithPrice[]
}> {
  const supabase = await createServerSupabaseClient()

  // 설정 가져오기
  const { data: settingData } = await supabase
    .from('admin_settings')
    .select('setting_value')
    .eq('setting_key', 'floating_banner_settings')
    .single()

  const settings: FloatingBannerSettings = (settingData?.setting_value as FloatingBannerSettings) || {
    featured_category_id: null,
    is_enabled: true,
    banner_text: null,
  }

  // 상품 목록 가져오기 (가격 정보 포함 - 미리보기용)
  const { data: categories } = await supabase
    .from('product_categories')
    .select('id, name, price, discount_price, timer_duration_minutes')
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  return {
    settings,
    categories: (categories || []) as CategoryOptionWithPrice[],
  }
}

async function getLandingStatsSettings(): Promise<LandingStatsSettings> {
  const supabase = await createServerSupabaseClient()

  const { data } = await supabase
    .from('admin_settings')
    .select('setting_value')
    .eq('setting_key', 'landing_stats')
    .single()

  return data?.setting_value
    ? { ...DEFAULT_LANDING_STATS, ...(data.setting_value as LandingStatsSettings) }
    : DEFAULT_LANDING_STATS
}

export default async function AdminSettingsPage() {
  const [floatingBanner, landingStats] = await Promise.all([
    getFloatingBannerSettings(),
    getLandingStatsSettings(),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">사이트 설정</h2>
        <p className="text-sm text-slate-600">랜딩 페이지 통계 및 플로팅 배너를 관리합니다</p>
      </div>

      <SettingsTabs
        landingStatsForm={<LandingStatsForm initialSettings={landingStats} />}
        floatingBannerForm={
          <FloatingBannerForm
            initialSettings={floatingBanner.settings}
            categories={floatingBanner.categories}
          />
        }
      />
    </div>
  )
}
