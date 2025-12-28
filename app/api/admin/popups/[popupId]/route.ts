import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient, deleteImage, POPUP_IMAGES_BUCKET } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import type { PromotionPopupFormData } from '@/types/admin/popup'

interface RouteParams {
  params: Promise<{ popupId: string }>
}

/**
 * 개별 프로모션 팝업 관리 API
 */

// GET: 특정 팝업 조회
export const GET = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { popupId } = await routeParams.params
  const supabase = await createServiceRoleClient()

  const { data: popup, error } = await supabase
    .from('promotion_popups')
    .select('*')
    .eq('id', popupId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Popup not found' }, { status: 404 })
    }
    console.error('Popup query error:', error)
    return NextResponse.json({ error: 'Failed to fetch popup' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    popup,
  })
})

// PUT: 팝업 수정
export const PUT = withAdminAuth<RouteParams>(async (request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { popupId } = await routeParams.params
  const supabase = await createServiceRoleClient()
  const body: Partial<PromotionPopupFormData> = await request.json()

  const {
    title,
    banner_type,
    banner_content,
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

  // 업데이트할 데이터 구성
  const updateData: Record<string, unknown> = {}
  if (title !== undefined) updateData.title = title
  if (banner_type !== undefined) updateData.banner_type = banner_type
  if (banner_content !== undefined) updateData.banner_content = banner_content
  if (image_url !== undefined) updateData.image_url = image_url
  if (storage_path !== undefined) updateData.storage_path = storage_path
  if (link_url !== undefined) updateData.link_url = link_url
  if (link_target !== undefined) updateData.link_target = link_target
  if (start_date !== undefined) updateData.start_date = start_date
  if (end_date !== undefined) updateData.end_date = end_date
  if (is_active !== undefined) updateData.is_active = is_active
  if (show_today_close !== undefined) updateData.show_today_close = show_today_close
  if (display_order !== undefined) updateData.display_order = display_order

  const { data: popup, error } = await supabase
    .from('promotion_popups')
    .update(updateData)
    .eq('id', popupId)
    .select()
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Popup not found' }, { status: 404 })
    }
    console.error('Popup update error:', error)
    return NextResponse.json({ error: 'Failed to update popup' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    popup,
  })
})

// DELETE: 팝업 삭제
export const DELETE = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { popupId } = await routeParams.params
  const supabase = await createServiceRoleClient()

  // 먼저 팝업 정보 조회 (스토리지 경로 확인용)
  const { data: existingPopup, error: fetchError } = await supabase
    .from('promotion_popups')
    .select('storage_path')
    .eq('id', popupId)
    .single()

  if (fetchError) {
    if (fetchError.code === 'PGRST116') {
      return NextResponse.json({ error: 'Popup not found' }, { status: 404 })
    }
    console.error('Popup fetch error:', fetchError)
    return NextResponse.json({ error: 'Failed to fetch popup' }, { status: 500 })
  }

  // 스토리지에서 이미지 삭제
  if (existingPopup?.storage_path) {
    const deleteResult = await deleteImage(existingPopup.storage_path, POPUP_IMAGES_BUCKET)
    if (!deleteResult.success) {
      console.warn('Failed to delete popup image from storage:', deleteResult.error)
    }
  }

  // DB에서 팝업 삭제
  const { error: deleteError } = await supabase
    .from('promotion_popups')
    .delete()
    .eq('id', popupId)

  if (deleteError) {
    console.error('Popup delete error:', deleteError)
    return NextResponse.json({ error: 'Failed to delete popup' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    message: 'Popup deleted successfully',
  })
})
