import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import type { FloatingBannerSettings } from '@/types/database'

/**
 * 플로팅 배너 설정 API
 */

// GET: 설정 조회
export const GET = withAdminAuth(async () => {
  const supabase = await createServiceRoleClient()

  const { data, error } = await supabase
    .from('admin_settings')
    .select('setting_value')
    .eq('setting_key', 'floating_banner_settings')
    .single()

  if (error && error.code !== 'PGRST116') {
    console.error('Settings query error:', error)
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }

  const settings: FloatingBannerSettings = (data?.setting_value as FloatingBannerSettings) || {
    featured_category_id: null,
    is_enabled: true,
    banner_text: null,
  }

  return NextResponse.json({
    success: true,
    settings,
  })
})

// PUT: 설정 업데이트
export const PUT = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServiceRoleClient()
  const body = await request.json()

  const { is_enabled, featured_category_id, banner_text } = body

  const settings: FloatingBannerSettings = {
    is_enabled: is_enabled ?? true,
    featured_category_id: featured_category_id || null,
    banner_text: banner_text || null,
  }

  // upsert 사용
  const { error } = await supabase
    .from('admin_settings')
    .upsert(
      {
        setting_key: 'floating_banner_settings',
        setting_value: settings,
        description: '하단 플로팅 배너 설정',
      },
      { onConflict: 'setting_key' }
    )

  if (error) {
    console.error('Settings update error:', error)
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    settings,
  })
})
