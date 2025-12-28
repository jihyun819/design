/**
 * PopupForm Component
 *
 * 프로모션 팝업 생성/수정 폼
 */

'use client'

import { useState, useRef, useEffect } from 'react'
import { X, Upload, Loader2 } from 'lucide-react'
import Image from 'next/image'
import { PromotionPopup } from '@/types/admin/popup'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { Switch } from '@/components/ui-base/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui-base/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui-base/select'

interface PopupFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: 'create' | 'edit'
  popup: PromotionPopup | null
  onSubmit: (data: FormData | Record<string, unknown>) => Promise<void>
  isSubmitting: boolean
}

export function PopupForm({
  open,
  onOpenChange,
  mode,
  popup,
  onSubmit,
  isSubmitting,
}: PopupFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 폼 상태
  const [title, setTitle] = useState('')
  const [bannerType, setBannerType] = useState<'popup' | 'top_banner'>('popup')
  const [linkUrl, setLinkUrl] = useState('')
  const [linkTarget, setLinkTarget] = useState<'_self' | '_blank'>('_self')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [showTodayClose, setShowTodayClose] = useState(true)
  const [displayOrder, setDisplayOrder] = useState(0)

  // 이미지 상태
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  // 수정 모드일 때 기존 데이터로 초기화
  useEffect(() => {
    if (mode === 'edit' && popup) {
      setTitle(popup.title)
      setBannerType((popup.banner_type as 'popup' | 'top_banner') || 'popup')
      setLinkUrl(popup.link_url || '')
      setLinkTarget(popup.link_target as '_self' | '_blank')
      setStartDate(popup.start_date ? popup.start_date.split('T')[0] : '')
      setEndDate(popup.end_date ? popup.end_date.split('T')[0] : '')
      setIsActive(popup.is_active)
      setShowTodayClose(popup.show_today_close)
      setDisplayOrder(popup.display_order)
      setImagePreview(popup.image_url)
      setImageFile(null)
    } else {
      // 생성 모드: 초기화
      setTitle('')
      setBannerType('popup')
      setLinkUrl('')
      setLinkTarget('_self')
      setStartDate('')
      setEndDate('')
      setIsActive(true)
      setShowTodayClose(true)
      setDisplayOrder(0)
      setImagePreview(null)
      setImageFile(null)
    }
  }, [mode, popup, open])

  // 파일 선택 핸들러
  const handleFileSelect = (file: File) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!validTypes.includes(file.type)) {
      alert('JPEG, PNG, WebP, GIF 이미지만 업로드 가능합니다.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('파일 크기는 5MB 이하여야 합니다.')
      return
    }

    setImageFile(file)
    const reader = new FileReader()
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  // 드래그 앤 드롭 핸들러
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  // 폼 제출
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim()) {
      alert('제목을 입력해주세요.')
      return
    }

    if (mode === 'create' && !imageFile) {
      alert('이미지를 업로드해주세요.')
      return
    }

    if (mode === 'create' && imageFile) {
      // 새 팝업/배너: FormData로 파일 업로드
      const formData = new FormData()
      formData.append('file', imageFile)
      formData.append('title', title)
      formData.append('banner_type', bannerType)
      formData.append('banner_content', JSON.stringify({}))
      if (linkUrl) formData.append('link_url', linkUrl)
      formData.append('link_target', linkTarget)
      if (startDate) formData.append('start_date', new Date(startDate).toISOString())
      if (endDate) formData.append('end_date', new Date(endDate).toISOString())
      formData.append('is_active', String(isActive))
      formData.append('show_today_close', String(showTodayClose))
      formData.append('display_order', String(displayOrder))

      await onSubmit(formData)
    } else {
      // 수정: JSON으로 전송
      await onSubmit({
        title,
        banner_type: bannerType,
        banner_content: {},
        link_url: linkUrl || null,
        link_target: linkTarget,
        start_date: startDate ? new Date(startDate).toISOString() : null,
        end_date: endDate ? new Date(endDate).toISOString() : null,
        is_active: isActive,
        show_today_close: showTodayClose,
        display_order: displayOrder,
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? '팝업 추가' : '팝업 수정'}
          </DialogTitle>
          <DialogDescription>
            프로모션 팝업 정보를 입력하세요
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 제목 */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-slate-700 font-medium">제목 *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="관리용 제목 (예: 신년 이벤트 팝업)"
              required
              className="bg-white text-slate-900"
            />
          </div>

          {/* 배너 타입 선택 */}
          <div className="space-y-2">
            <Label className="text-slate-700 font-medium">배너 타입 *</Label>
            <Select value={bannerType} onValueChange={(v) => setBannerType(v as 'popup' | 'top_banner')}>
              <SelectTrigger className="bg-white text-slate-900">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popup">팝업 (이미지 모달)</SelectItem>
                <SelectItem value="top_banner">상단 배너 (이미지 배너)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-slate-500">
              {bannerType === 'popup'
                ? '랜딩 페이지에 모달로 표시되는 팝업입니다'
                : '랜딩 페이지 상단에 고정되는 이미지 배너입니다'}
            </p>
          </div>

          {/* 이미지 업로드 */}
          <div className="space-y-2">
            <Label className="text-slate-700 font-medium">이미지 *</Label>
            <div
              className={`relative border-2 border-dashed rounded-lg p-4 transition-colors cursor-pointer bg-white ${
                isDragging
                  ? 'border-violet-500 bg-violet-50'
                  : 'border-slate-300 hover:border-slate-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              {imagePreview ? (
                <div className="relative aspect-[4/3]">
                  <Image
                    src={imagePreview}
                    alt="Preview"
                    fill
                    className="object-contain rounded"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setImageFile(null)
                      setImagePreview(mode === 'edit' && popup ? popup.image_url : null)
                    }}
                    className="absolute top-2 right-2 p-1 bg-white rounded-full shadow hover:bg-slate-100"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                  <Upload className="size-10 mb-2" />
                  <p className="text-sm">클릭하거나 이미지를 드래그하세요</p>
                  <p className="text-xs text-slate-400 mt-1">
                    JPEG, PNG, WebP, GIF (최대 5MB)
                  </p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleFileSelect(file)
                }}
              />
            </div>
          </div>

          {/* 링크 URL */}
          <div className="space-y-2">
            <Label htmlFor="linkUrl" className="text-slate-700 font-medium">링크 URL</Label>
            <Input
              id="linkUrl"
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com"
              className="bg-white text-slate-900"
            />
          </div>

          {/* 링크 타겟 */}
          <div className="space-y-2">
            <Label className="text-slate-700 font-medium">링크 열기 방식</Label>
            <Select value={linkTarget} onValueChange={(v) => setLinkTarget(v as '_self' | '_blank')}>
              <SelectTrigger className="bg-white text-slate-900">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="_self">현재 창</SelectItem>
                <SelectItem value="_blank">새 창</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 노출 기간 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate" className="text-slate-700 font-medium">시작일</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-white text-slate-900"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate" className="text-slate-700 font-medium">종료일</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-white text-slate-900"
              />
            </div>
          </div>

          {/* 표시 순서 */}
          <div className="space-y-2">
            <Label htmlFor="displayOrder" className="text-slate-700 font-medium">표시 순서</Label>
            <Input
              id="displayOrder"
              type="number"
              min={0}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(parseInt(e.target.value, 10) || 0)}
              className="bg-white text-slate-900"
            />
            <p className="text-xs text-slate-500">낮은 숫자가 먼저 표시됩니다</p>
          </div>

          {/* 스위치 옵션들 */}
          <div className="space-y-4 pt-2 border-t border-slate-200 mt-4">
            <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3 bg-white">
              <div>
                <Label className="text-slate-700 font-medium">활성화</Label>
                <p className="text-xs text-slate-500">비활성화 시 팝업이 표시되지 않습니다</p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3 bg-white">
              <div>
                <Label className="text-slate-700 font-medium">&quot;오늘 하루 안보기&quot; 버튼</Label>
                <p className="text-xs text-slate-500">사용자가 팝업을 숨길 수 있습니다</p>
              </div>
              <Switch checked={showTodayClose} onCheckedChange={setShowTodayClose} />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              취소
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 mr-2 animate-spin" />
                  저장 중...
                </>
              ) : mode === 'create' ? (
                '추가'
              ) : (
                '저장'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
