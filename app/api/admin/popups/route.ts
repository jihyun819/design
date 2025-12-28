import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import type { PromotionPopupFormData } from '@/types/admin/popup'

/**
 * 프로모션 팝업 관리 API
 */

// GET: 팝업 목록 조회 (비인증 사용자도 활성화된 팝업 조회 가능)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const includeInactive = searchParams.get('include_inactive') === 'true'

  const supabase = await createServiceRoleClient()

  let query = supabase
    .from('promotion_popups')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })

  // 관리자가 아니면 활성화된 팝업만 표시
  if (!includeInactive) {
    const now = new Date().toISOString()
    query = query
      .eq('is_active', true)
      .or(`start_date.is.null,start_date.lte.${now}`)
      .or(`end_date.is.null,end_date.gte.${now}`)
  }

  const { data: popups, error } = await query

  if (error) {
    console.error('Popups query error:', error)
    return NextResponse.json({ error: 'Failed to fetch popups' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    popups,
  })
}

// POST: 새 팝업 생성
export const POST = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServiceRoleClient()
  const body: PromotionPopupFormData = await request.json()

  const {
    title,
    image_url,
    storage_path,
    link_url,
    link_target,
    start_date,
    end_date,
    is_active,
    show_today_close,
    display_order,
  } = body

  // 필수 필드 검증
  if (!title || !image_url) {
    return NextResponse.json(
      { error: 'Missing required fields: title, image_url' },
      { status: 400 }
    )
  }

  const { data: popup, error } = await supabase
    .from('promotion_popups')
    .insert({
      title,
      image_url,
      storage_path: storage_path || null,
      link_url: link_url || null,
      link_target: link_target || '_self',
      start_date: start_date || null,
      end_date: end_date || null,
      is_active: is_active ?? true,
      show_today_close: show_today_close ?? true,
      display_order: display_order ?? 0,
    })
    .select()
    .single()

  if (error) {
    console.error('Popup creation error:', error)
    return NextResponse.json({ error: 'Failed to create popup' }, { status: 500 })
  }

  return NextResponse.json(
    {
      success: true,
      popup,
    },
    { status: 201 }
  )
})
