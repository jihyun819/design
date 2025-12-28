/**
 * Notification Templates [id] API Routes
 *
 * PUT: 알림 템플릿 수정
 * DELETE: 알림 템플릿 삭제
 *
 * SOLID 원칙 적용:
 * - S: 개별 알림 템플릿 수정/삭제 담당
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

interface RouteParams {
  params: Promise<{ id: string }>
}

/**
 * PUT /api/admin/notifications/[id]
 * 알림 템플릿 수정
 */
export const PUT = withAdminAuth<RouteParams>(async (request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { id } = await routeParams.params
  const body = await request.json()
  const { template_type, template_name, template_content, is_active } = body

  const supabase = await createServiceRoleClient()

  // 템플릿 수정
  const { data: updatedTemplate, error } = await supabase
    .from('notification_templates')
    .update({
      template_type,
      template_name,
      template_content,
      is_active,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating notification template:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!updatedTemplate) {
    return NextResponse.json({ error: 'Template not found' }, { status: 404 })
  }

  return NextResponse.json(updatedTemplate)
})

/**
 * DELETE /api/admin/notifications/[id]
 * 알림 템플릿 삭제
 */
export const DELETE = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { id } = await routeParams.params
  const supabase = await createServiceRoleClient()

  // 템플릿 삭제
  const { error } = await supabase
    .from('notification_templates')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting notification template:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ message: 'Template deleted successfully' })
})
