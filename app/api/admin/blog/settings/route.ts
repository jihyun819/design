import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { checkAdminAuth } from '@/lib/admin'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { BlogAutomationSettings } from '@/types/blog'

// 기본 자동화 설정
const DEFAULT_SETTINGS: BlogAutomationSettings = {
  auto_publish_enabled: false,
  min_seo_score_for_auto_publish: 70,
  notify_on_new_ai_post: true,
  default_category_id: null,
}

/**
 * API 키 또는 관리자 세션 인증 체크
 */
async function checkAuth(request: NextRequest): Promise<{ isAuthorized: boolean; isApiKey: boolean }> {
  const apiKey = request.headers.get('X-API-Key')
  if (apiKey) {
    const validApiKey = process.env.BLOG_BOT_API_KEY
    if (apiKey === validApiKey) {
      return { isAuthorized: true, isApiKey: true }
    }
    return { isAuthorized: false, isApiKey: true }
  }

  const adminCheck = await checkAdminAuth()
  return { isAuthorized: adminCheck.isAdmin, isApiKey: false }
}

/**
 * GET /api/admin/blog/settings
 * 블로그 자동화 설정 조회
 *
 * Blog Bot에서도 X-API-Key로 조회 가능 (자동 발행 여부 확인용)
 */
export async function GET(request: NextRequest) {
  const auth = await checkAuth(request)
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { error: auth.isApiKey ? 'Invalid API key' : 'Unauthorized' },
      { status: 401 }
    )
  }

  const supabase = await createServiceRoleClient()

  const { data, error } = await supabase
    .from('admin_settings')
    .select('setting_value')
    .eq('setting_key', 'blog_automation')
    .single()

  if (error && error.code !== 'PGRST116') {
    console.error('Failed to fetch blog settings:', error)
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }

  const settings: BlogAutomationSettings = {
    ...DEFAULT_SETTINGS,
    ...(data?.setting_value as object || {}),
  }

  return NextResponse.json(settings)
}

/**
 * PUT /api/admin/blog/settings
 * 블로그 자동화 설정 수정 (관리자만)
 */
export const PUT = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServiceRoleClient()
  const body: Partial<BlogAutomationSettings> = await request.json()

  // 현재 설정 조회
  const { data: currentData } = await supabase
    .from('admin_settings')
    .select('setting_value')
    .eq('setting_key', 'blog_automation')
    .single()

  const currentSettings = {
    ...DEFAULT_SETTINGS,
    ...(currentData?.setting_value as object || {}),
  }

  // 새 설정 병합
  const newSettings: BlogAutomationSettings = {
    auto_publish_enabled: body.auto_publish_enabled ?? currentSettings.auto_publish_enabled,
    min_seo_score_for_auto_publish: body.min_seo_score_for_auto_publish ?? currentSettings.min_seo_score_for_auto_publish,
    notify_on_new_ai_post: body.notify_on_new_ai_post ?? currentSettings.notify_on_new_ai_post,
    default_category_id: body.default_category_id !== undefined ? body.default_category_id : currentSettings.default_category_id,
  }

  // 설정 upsert (setting_key 기준으로 충돌 처리)
  const { error } = await supabase
    .from('admin_settings')
    .upsert(
      {
        setting_key: 'blog_automation',
        setting_value: newSettings,
        description: '블로그 AI 자동화 설정',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'setting_key' }
    )

  if (error) {
    console.error('Failed to update blog settings:', error)
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
  }

  return NextResponse.json(newSettings)
})
