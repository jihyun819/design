/**
 * Notification Templates API Routes
 *
 * GET: 알림 템플릿 목록 조회
 * POST: 새 알림 템플릿 생성
 *
 * SOLID 원칙 적용:
 * - S: 알림 템플릿 CRUD 담당
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

/**
 * GET /api/admin/notifications
 * 알림 템플릿 목록 조회
 */
export const GET = withAdminAuth(async () => {
  const supabase = await createServiceRoleClient()

  // 알림 템플릿 조회
  const { data: templates, error } = await supabase
    .from('notification_templates')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching notification templates:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(templates)
})

/**
 * POST /api/admin/notifications
 * 새 알림 템플릿 생성
 */
export const POST = withAdminAuth(async (request: NextRequest) => {
  const body = await request.json()
  const { template_type, template_name, template_content, is_active } = body

  // 필수 필드 검증
  if (!template_name || !template_content) {
    return NextResponse.json(
      { error: 'Missing required fields: template_name, template_content' },
      { status: 400 }
    )
  }

  const supabase = await createServiceRoleClient()

  // 새 템플릿 생성
  const { data: newTemplate, error } = await supabase
    .from('notification_templates')
    .insert({
      template_type: template_type || 'sms',
      template_name,
      template_content,
      is_active: is_active !== undefined ? is_active : true,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating notification template:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(newTemplate, { status: 201 })
})
