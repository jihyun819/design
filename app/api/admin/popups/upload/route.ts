import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { uploadImage, POPUP_IMAGES_BUCKET } from '@/lib/supabase/storage'

/**
 * 프로모션 팝업 이미지 업로드 API
 */

export const POST = withAdminAuth(async (request: NextRequest) => {
  const formData = await request.formData()
  const file = formData.get('file') as File | null
  const title = formData.get('title') as string | null
  const bannerType = (formData.get('banner_type') as string) || 'popup'
  const bannerContentStr = formData.get('banner_content') as string | null
  const linkUrl = formData.get('link_url') as string | null
  const linkTarget = formData.get('link_target') as string | null
  const startDate = formData.get('start_date') as string | null
  const endDate = formData.get('end_date') as string | null
  const isActive = formData.get('is_active')
  const showTodayClose = formData.get('show_today_close')
  const displayOrder = formData.get('display_order') as string | null

  // 필수 필드 검증
  if (!title) {
    return NextResponse.json({ error: 'Title is required' }, { status: 400 })
  }

  if (!file) {
    return NextResponse.json({ error: 'Image is required' }, { status: 400 })
  }

  // banner_content 파싱
  let bannerContent = {}
  if (bannerContentStr) {
    try {
      bannerContent = JSON.parse(bannerContentStr)
    } catch {
      bannerContent = {}
    }
  }

  // 이미지 업로드 (파일이 있는 경우만)
  let imageUrl = ''
  let storagePath = ''

  if (file) {
    const uploadResult = await uploadImage(file, POPUP_IMAGES_BUCKET)

    if (!uploadResult.success) {
      return NextResponse.json(
        { error: uploadResult.error || 'Failed to upload image' },
        { status: 500 }
      )
    }

    imageUrl = uploadResult.publicUrl || ''
    storagePath = uploadResult.storagePath || ''
  }

  // DB에 팝업/배너 레코드 생성
  const supabase = await createServiceRoleClient()

  const { data: popup, error: dbError } = await supabase
    .from('promotion_popups')
    .insert({
      title,
      banner_type: bannerType,
      banner_content: bannerContent,
      image_url: imageUrl,
      storage_path: storagePath,
      link_url: linkUrl || null,
      link_target: linkTarget || '_self',
      start_date: startDate || null,
      end_date: endDate || null,
      is_active: isActive === 'true',
      show_today_close: showTodayClose !== 'false',
      display_order: displayOrder ? parseInt(displayOrder, 10) : 0,
    })
    .select()
    .single()

  if (dbError) {
    console.error('DB insert error:', dbError)
    return NextResponse.json({ error: 'Failed to create popup record' }, { status: 500 })
  }

  return NextResponse.json(
    {
      success: true,
      popup,
    },
    { status: 201 }
  )
})
