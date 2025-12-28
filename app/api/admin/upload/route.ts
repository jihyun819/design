/**
 * 관리자 이미지 업로드 API
 *
 * POST /api/admin/upload
 * - FormData로 이미지 파일 받아서 Supabase Storage에 업로드
 * - 관리자 인증 필수
 *
 * Query params:
 * - bucket: 저장할 버킷 이름 (기본값: 'landing-images')
 * - folder: 버킷 내 폴더 경로 (선택)
 */

import { NextRequest, NextResponse } from 'next/server'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import {
  createServiceRoleClient,
  validateImageFile,
  generateUniqueFilePath,
} from '@/lib/supabase/storage'

// 랜딩 이미지 버킷 이름
const LANDING_IMAGES_BUCKET = 'landing-images'

export const POST = withAdminAuth(async (request: NextRequest) => {
  // 1. FormData에서 파일 추출
  const formData = await request.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return NextResponse.json(
      { error: '파일이 없습니다.' },
      { status: 400 }
    )
  }

  // 2. 파일 유효성 검사
  const validation = validateImageFile(file)
  if (!validation.valid) {
    return NextResponse.json(
      { error: validation.error },
      { status: 400 }
    )
  }

  // 3. 버킷 및 폴더 결정
  const { searchParams } = new URL(request.url)
  const bucket = searchParams.get('bucket') || LANDING_IMAGES_BUCKET
  const folder = searchParams.get('folder') || undefined

  // 4. Supabase Storage에 업로드
  const serviceClient = await createServiceRoleClient()
  const filePath = generateUniqueFilePath(file.name, folder)

  // 파일을 ArrayBuffer로 변환
  const arrayBuffer = await file.arrayBuffer()
  const fileBuffer = new Uint8Array(arrayBuffer)

  const { data, error: uploadError } = await serviceClient.storage
    .from(bucket)
    .upload(filePath, fileBuffer, {
      contentType: file.type,
      upsert: false,
    })

  if (uploadError) {
    console.error('Storage upload error:', uploadError)
    return NextResponse.json(
      { error: `업로드 실패: ${uploadError.message}` },
      { status: 500 }
    )
  }

  // 5. Public URL 생성
  const { data: urlData } = serviceClient.storage
    .from(bucket)
    .getPublicUrl(data.path)

  return NextResponse.json({
    success: true,
    publicUrl: urlData.publicUrl,
    storagePath: data.path,
    bucket,
  })
})

/**
 * DELETE /api/admin/upload
 * - Storage에서 이미지 삭제
 *
 * Body:
 * - storagePath: 삭제할 파일 경로
 * - bucket: 버킷 이름 (기본값: 'landing-images')
 */
export const DELETE = withAdminAuth(async (request: NextRequest) => {
  // 1. 요청 바디 파싱
  const body = await request.json()
  const { storagePath, bucket = LANDING_IMAGES_BUCKET } = body

  if (!storagePath) {
    return NextResponse.json(
      { error: '삭제할 파일 경로가 필요합니다.' },
      { status: 400 }
    )
  }

  // 2. Storage에서 삭제
  const serviceClient = await createServiceRoleClient()
  const { error: deleteError } = await serviceClient.storage
    .from(bucket)
    .remove([storagePath])

  if (deleteError) {
    console.error('Storage delete error:', deleteError)
    return NextResponse.json(
      { error: `삭제 실패: ${deleteError.message}` },
      { status: 500 }
    )
  }

  return NextResponse.json({ success: true })
})
