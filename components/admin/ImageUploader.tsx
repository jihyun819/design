/**
 * ImageUploader Component
 *
 * 이미지 업로드 컴포넌트
 * - 파일 선택 또는 드래그 앤 드롭
 * - URL 직접 입력 지원
 * - 업로드 진행 상태 표시
 * - 이미지 미리보기
 *
 * @example
 * <ImageUploader
 *   value={imageUrl}
 *   onChange={(url) => setValue('imageUrl', url)}
 *   bucket="landing-images"
 *   folder="hero"
 * />
 */

'use client'

import { useState, useRef, useCallback } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { Card } from '@/components/ui-base/card'
import { Upload, Link, X, Loader2, ImagePlus, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ImageUploaderProps {
  /** 현재 이미지 URL */
  value?: string
  /** URL 변경 콜백 */
  onChange: (url: string) => void
  /** Storage 버킷 이름 */
  bucket?: string
  /** 버킷 내 폴더 경로 */
  folder?: string
  /** 라벨 (선택) */
  label?: string
  /** 에러 메시지 (선택) */
  error?: string
  /** 비활성화 여부 */
  disabled?: boolean
  /** 클래스 이름 */
  className?: string
}

type UploadMode = 'file' | 'url'

export function ImageUploader({
  value,
  onChange,
  bucket = 'landing-images',
  folder,
  label,
  error,
  disabled = false,
  className,
}: ImageUploaderProps) {
  const [mode, setMode] = useState<UploadMode>('file')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [urlInput, setUrlInput] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 파일 업로드 처리
  const handleFileUpload = useCallback(async (file: File) => {
    if (disabled) return

    setUploading(true)
    setUploadError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const params = new URLSearchParams()
      params.set('bucket', bucket)
      if (folder) params.set('folder', folder)

      const response = await fetch(`/api/admin/upload?${params.toString()}`, {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || '업로드에 실패했습니다.')
      }

      onChange(result.publicUrl)
    } catch (err) {
      const message = err instanceof Error ? err.message : '업로드에 실패했습니다.'
      setUploadError(message)
    } finally {
      setUploading(false)
    }
  }, [bucket, folder, onChange, disabled])

  // 파일 선택 핸들러
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileUpload(file)
    }
    // 같은 파일 재선택 가능하도록 초기화
    e.target.value = ''
  }, [handleFileUpload])

  // 드래그 앤 드롭 핸들러
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    if (!disabled) setDragOver(true)
  }, [disabled])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)

    if (disabled) return

    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('image/')) {
      handleFileUpload(file)
    } else {
      setUploadError('이미지 파일만 업로드할 수 있습니다.')
    }
  }, [disabled, handleFileUpload])

  // URL 입력 적용
  const handleUrlApply = useCallback(() => {
    if (urlInput.trim()) {
      onChange(urlInput.trim())
      setUrlInput('')
      setUploadError(null)
    }
  }, [urlInput, onChange])

  // 이미지 제거
  const handleRemove = useCallback(() => {
    onChange('')
    setUploadError(null)
  }, [onChange])

  // 드롭존 클릭
  const handleDropZoneClick = useCallback(() => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click()
    }
  }, [disabled])

  const displayError = error || uploadError

  return (
    <div className={cn('space-y-3', className)}>
      {/* 라벨 */}
      {label && <Label>{label}</Label>}

      {/* 모드 전환 탭 */}
      <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setMode('file')}
          className={cn(
            'px-3 py-1.5 text-sm rounded-md transition-colors',
            mode === 'file'
              ? 'bg-background shadow-sm font-medium'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Upload className="size-4 inline-block mr-1.5" />
          파일 업로드
        </button>
        <button
          type="button"
          onClick={() => setMode('url')}
          className={cn(
            'px-3 py-1.5 text-sm rounded-md transition-colors',
            mode === 'url'
              ? 'bg-background shadow-sm font-medium'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Link className="size-4 inline-block mr-1.5" />
          URL 입력
        </button>
      </div>

      {/* 이미지 미리보기 (있을 때) */}
      {value && (
        <Card className="relative overflow-hidden">
          <div className="relative aspect-video bg-muted">
            <Image
              src={value}
              alt="업로드된 이미지"
              fill
              className="object-contain"
              unoptimized // 외부 URL 지원
            />
          </div>
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2 size-8"
            onClick={handleRemove}
            disabled={disabled}
          >
            <X className="size-4" />
          </Button>
          <div className="p-2 text-xs text-muted-foreground truncate bg-muted/50">
            {value}
          </div>
        </Card>
      )}

      {/* 파일 업로드 모드 */}
      {mode === 'file' && !value && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileSelect}
            className="hidden"
            disabled={disabled || uploading}
          />
          <div
            onClick={handleDropZoneClick}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
              dragOver
                ? 'border-primary bg-primary/5'
                : 'border-muted-foreground/25 hover:border-muted-foreground/50',
              disabled && 'opacity-50 cursor-not-allowed',
              uploading && 'pointer-events-none'
            )}
          >
            {uploading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="size-10 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">업로드 중...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <ImagePlus className="size-10 text-muted-foreground/50" />
                <div>
                  <p className="text-sm font-medium">
                    클릭하거나 이미지를 드래그하세요
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    JPEG, PNG, WebP, GIF (최대 5MB)
                  </p>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* URL 입력 모드 */}
      {mode === 'url' && !value && (
        <div className="flex gap-2">
          <Input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/image.jpg"
            disabled={disabled}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleUrlApply()
              }
            }}
          />
          <Button
            type="button"
            variant="secondary"
            onClick={handleUrlApply}
            disabled={disabled || !urlInput.trim()}
          >
            적용
          </Button>
        </div>
      )}

      {/* 에러 메시지 */}
      {displayError && (
        <div className="flex items-center gap-1.5 text-sm text-destructive">
          <AlertCircle className="size-4 flex-shrink-0" />
          <span>{displayError}</span>
        </div>
      )}
    </div>
  )
}
