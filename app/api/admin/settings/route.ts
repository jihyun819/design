import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

export const GET = withAdminAuth(async () => {
  const supabase = await createServiceRoleClient()

  // 설정 조회 (pricing_settings 제거 - 상품 관리로 통합)
  const { data: settings, error } = await supabase
    .from('admin_settings')
    .select('setting_key, setting_value')
    .in('setting_key', ['timer_settings', 'review_validation_rules'])

  if (error) {
    console.error('Settings query error:', error)
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }

  // 설정 파싱
  const timerSettings = settings?.find((s) => s.setting_key === 'timer_settings')?.setting_value || {}
  const reviewRules = settings?.find((s) => s.setting_key === 'review_validation_rules')?.setting_value || []

  return NextResponse.json({
    success: true,
    settings: {
      // 가격 설정은 상품 관리(product_categories)에서 관리
      timer_duration_minutes: timerSettings.duration_minutes || 60,
      timer_end_time: timerSettings.end_time || null,
      review_validation_rules: reviewRules,
    },
  })
})

export const PUT = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServiceRoleClient()

  const body = await request.json()
  const { timer_duration_minutes, timer_end_time, review_validation_rules } = body
  // 가격 설정(regular_price, discounted_price)은 상품 관리에서 처리

  // timer 설정 업데이트 (요청에 포함된 경우만)
  if (timer_duration_minutes !== undefined || timer_end_time !== undefined) {
    const { error: timerError } = await supabase
      .from('admin_settings')
      .upsert({
        setting_key: 'timer_settings',
        setting_value: {
          duration_minutes: timer_duration_minutes,
          end_time: timer_end_time,
          fallback_discount_percentage: 10,
          fallback_message: '오늘만 특별 할인!',
        },
        description: '타이머 설정',
        updated_at: new Date().toISOString(),
      })

    if (timerError) {
      console.error('Timer update error:', timerError)
      return NextResponse.json({ error: 'Failed to update timer settings' }, { status: 500 })
    }
  }

  // review_validation_rules 업데이트 (요청에 포함된 경우만)
  if (review_validation_rules !== undefined) {
    const { error: reviewError } = await supabase
      .from('admin_settings')
      .upsert({
        setting_key: 'review_validation_rules',
        setting_value: review_validation_rules,
        description: 'External blog review validation rules',
        updated_at: new Date().toISOString(),
      })

    if (reviewError) {
      console.error('Review rules update error:', reviewError)
      return NextResponse.json({ error: 'Failed to update review validation rules' }, { status: 500 })
    }
  }

  // 홈페이지 캐시 무효화
  revalidatePath('/')

  return NextResponse.json({
    success: true,
    message: '설정이 업데이트되었습니다.',
  })
})
