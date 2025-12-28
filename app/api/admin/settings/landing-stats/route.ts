/**
 * Landing Stats Settings API
 *
 * GET: 랜딩 통계 설정 조회
 * PUT: 랜딩 통계 설정 업데이트
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import type { LandingStatsSettings } from '@/types/database'

// 기본값
const DEFAULT_STATS: LandingStatsSettings = {
  total_users: 2847,
  average_rating: 4.8,
  satisfaction_rate: 97,
  remaining_slots: 73,
  total_slots: 500,
  purchased_count: 427,
  average_generation_time: '3분 42초',
  experience_years: 15,
}

export const GET = withAdminAuth(async () => {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('admin_settings')
    .select('setting_value')
    .eq('setting_key', 'landing_stats')
    .single()

  if (error && error.code !== 'PGRST116') {
    console.error('Failed to fetch landing stats:', error)
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }

  const settings: LandingStatsSettings = data?.setting_value
    ? { ...DEFAULT_STATS, ...(data.setting_value as LandingStatsSettings) }
    : DEFAULT_STATS

  return NextResponse.json({ success: true, data: settings })
})

export const PUT = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServerSupabaseClient()
  const body = (await request.json()) as Partial<LandingStatsSettings>

  // 유효성 검사
  if (body.average_rating !== undefined && (body.average_rating < 0 || body.average_rating > 5)) {
    return NextResponse.json({ error: '평균 별점은 0~5 사이여야 합니다' }, { status: 400 })
  }

  if (
    body.satisfaction_rate !== undefined &&
    (body.satisfaction_rate < 0 || body.satisfaction_rate > 100)
  ) {
    return NextResponse.json({ error: '만족도는 0~100 사이여야 합니다' }, { status: 400 })
  }

  // 기존 설정 가져오기
  const { data: existing } = await supabase
    .from('admin_settings')
    .select('setting_value')
    .eq('setting_key', 'landing_stats')
    .single()

  const currentSettings = existing?.setting_value || DEFAULT_STATS
  const newSettings = { ...currentSettings, ...body }

  // upsert
  const { error } = await supabase.from('admin_settings').upsert(
    {
      setting_key: 'landing_stats',
      setting_value: newSettings,
      description: '랜딩 페이지 통계 숫자 (누적 사용자, 평균 별점, 만족도 등)',
    },
    { onConflict: 'setting_key' }
  )

  if (error) {
    console.error('Failed to save landing stats:', error)
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 })
  }

  return NextResponse.json({ success: true, data: newSettings })
})
