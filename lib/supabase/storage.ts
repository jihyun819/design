import { createServerClient } from '@supabase/ssr'

// Storage bucket 이름
export const POPUP_IMAGES_BUCKET = 'popup-images'

// 허용된 이미지 MIME 타입
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]

// 최대 파일 크기 (5MB)
export const MAX_FILE_SIZE = 5 * 1024 * 1024

/**
 * Service Role을 사용하는 Supabase 클라이언트 생성
 * Storage 작업에 필요 (RLS 우회)
 */
export async function createServiceRoleClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || ''
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || ''

  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured')
  }

  return createServerClient(supabaseUrl, serviceRoleKey, {
    cookies: {
      getAll() {
        return []
      },
      setAll() {},
    },
  })
}

/**
 * 고유한 파일 경로 생성
 * @param fileName 원본 파일명
 * @param folder 폴더 경로 (선택)
 */
export function generateUniqueFilePath(fileName: string, folder?: string): string {
  const timestamp = Date.now()
  const randomId = Math.random().toString(36).substring(2, 8)
  const extension = fileName.split('.').pop()?.toLowerCase() || 'jpg'

  // 한글 및 특수문자를 제거하고 영문+숫자만 남김 (Supabase Storage 호환성)
  const sanitizedName = fileName
    .replace(/\.[^/.]+$/, '') // 확장자 제거
    .replace(/[^a-zA-Z0-9]/g, '') // 영문+숫자만 남김
    .substring(0, 30) // 길이 제한

  // sanitizedName이 비어있으면 'image' 사용
  const finalName = sanitizedName || 'image'
  const uniqueName = `${timestamp}_${randomId}_${finalName}.${extension}`

  return folder ? `${folder}/${uniqueName}` : uniqueName
}

/**
 * 파일 유효성 검사
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `허용되지 않는 파일 형식입니다. 허용 형식: JPEG, PNG, WebP, GIF`,
    }
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `파일 크기가 너무 큽니다. 최대 크기: ${MAX_FILE_SIZE / 1024 / 1024}MB`,
    }
  }

  return { valid: true }
}

interface UploadResult {
  success: boolean
  publicUrl?: string
  storagePath?: string
  error?: string
}

/**
 * 이미지를 Supabase Storage에 업로드
 * @param file 업로드할 파일
 * @param bucket 버킷 이름
 * @param folder 폴더 경로 (선택)
 */
export async function uploadImage(
  file: File,
  bucket: string = POPUP_IMAGES_BUCKET,
  folder?: string
): Promise<UploadResult> {
  try {
    // 파일 유효성 검사
    const validation = validateImageFile(file)
    if (!validation.valid) {
      return { success: false, error: validation.error }
    }

    const supabase = await createServiceRoleClient()
    const filePath = generateUniqueFilePath(file.name, folder)

    // 파일을 ArrayBuffer로 변환
    const arrayBuffer = await file.arrayBuffer()
    const fileBuffer = new Uint8Array(arrayBuffer)

    // Storage에 업로드
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, fileBuffer, {
        contentType: file.type,
        upsert: false,
      })

    if (error) {
      console.error('Storage upload error:', error)
      return { success: false, error: error.message }
    }

    // Public URL 생성
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path)

    return {
      success: true,
      publicUrl: urlData.publicUrl,
      storagePath: data.path,
    }
  } catch (error) {
    console.error('Upload error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed',
    }
  }
}

/**
 * Storage에서 이미지 삭제
 * @param storagePath Storage 경로
 * @param bucket 버킷 이름
 */
export async function deleteImage(
  storagePath: string,
  bucket: string = POPUP_IMAGES_BUCKET
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createServiceRoleClient()

    const { error } = await supabase.storage
      .from(bucket)
      .remove([storagePath])

    if (error) {
      console.error('Storage delete error:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error) {
    console.error('Delete error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Delete failed',
    }
  }
}

/**
 * 이미지 교체 (기존 이미지 삭제 후 새 이미지 업로드)
 * @param oldStoragePath 기존 이미지 경로
 * @param newFile 새 파일
 * @param bucket 버킷 이름
 * @param folder 폴더 경로 (선택)
 */
export async function replaceImage(
  oldStoragePath: string | null,
  newFile: File,
  bucket: string = POPUP_IMAGES_BUCKET,
  folder?: string
): Promise<UploadResult> {
  // 기존 이미지가 있으면 삭제
  if (oldStoragePath) {
    const deleteResult = await deleteImage(oldStoragePath, bucket)
    if (!deleteResult.success) {
      console.warn('Failed to delete old image:', deleteResult.error)
      // 삭제 실패해도 새 이미지 업로드는 진행
    }
  }

  // 새 이미지 업로드
  return uploadImage(newFile, bucket, folder)
}
