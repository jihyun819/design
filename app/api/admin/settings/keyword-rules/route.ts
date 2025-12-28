import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { ReviewValidationConfig } from '@/types/admin'

// GET: 키워드 룰 조회
export const GET = withAdminAuth(async () => {
  const supabase = await createServiceRoleClient()

  const { data, error } = await supabase
    .from('admin_settings')
    .select('setting_value')
    .eq('setting_key', 'review_keyword_rules')
    .single()

  if (error) {
    // 설정이 없는 경우 기본값 반환
    if (error.code === 'PGRST116') {
      return NextResponse.json({
        success: true,
        rules: [],
        pass_criteria: 'all_required',
      })
    }
    console.error('Keyword rules query error:', error)
    return NextResponse.json({ error: 'Failed to fetch keyword rules' }, { status: 500 })
  }

  const config = data?.setting_value as ReviewValidationConfig | null

  return NextResponse.json({
    success: true,
    rules: config?.rules || [],
    pass_criteria: config?.pass_criteria || 'all_required',
  })
})

// PUT: 키워드 룰 업데이트
export const PUT = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServiceRoleClient()
  const body = await request.json()
  const { rules, pass_criteria } = body

  // 유효성 검사
  if (!Array.isArray(rules)) {
    return NextResponse.json({ error: 'Rules must be an array' }, { status: 400 })
  }

  const config: ReviewValidationConfig = {
    rules,
    pass_criteria: pass_criteria || 'all_required',
  }

  const { error } = await supabase.from('admin_settings').upsert({
    setting_key: 'review_keyword_rules',
    setting_value: config,
    description: '외부 리뷰 검증용 키워드 룰',
    updated_at: new Date().toISOString(),
  })

  if (error) {
    console.error('Keyword rules update error:', error)
    return NextResponse.json({ error: 'Failed to update keyword rules' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    message: '키워드 룰이 저장되었습니다.',
  })
})
