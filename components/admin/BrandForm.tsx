/**
 * BrandForm Component
 *
 * 브랜드 매핑 생성/수정 다이얼로그
 */

'use client'

import { useState, useEffect } from 'react'
import { BrandCategoryMapping, BrandMappingFormData } from '@/types/brand'
import { GiftCategory, CATEGORY_LABELS } from '@/types/giftshop'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui-base/dialog'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui-base/select'
import { Switch } from '@/components/ui-base/switch'

interface BrandFormProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  brand: BrandCategoryMapping | null
  isSubmitting: boolean
  onSubmit: (data: BrandMappingFormData) => Promise<void>
  onCancel: () => void
}

export function BrandForm({
  isOpen,
  mode,
  brand,
  isSubmitting,
  onSubmit,
  onCancel,
}: BrandFormProps) {
  const [brandName, setBrandName] = useState('')
  const [brandCode, setBrandCode] = useState('')
  const [category, setCategory] = useState<GiftCategory>('etc')
  const [isActive, setIsActive] = useState(true)

  // 편집 모드일 때 폼 초기화
  useEffect(() => {
    if (isOpen && mode === 'edit' && brand) {
      setBrandName(brand.brand_name)
      setBrandCode(brand.brand_code || '')
      setCategory(brand.category)
      setIsActive(brand.is_active)
    } else if (isOpen && mode === 'create') {
      setBrandName('')
      setBrandCode('')
      setCategory('etc')
      setIsActive(true)
    }
  }, [isOpen, mode, brand])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!brandName.trim()) {
      return
    }

    await onSubmit({
      brand_name: brandName.trim(),
      brand_code: brandCode.trim() || undefined,
      category,
      is_active: isActive,
    })
  }

  // 'all' 카테고리 제외
  const categoryOptions = Object.entries(CATEGORY_LABELS).filter(([key]) => key !== 'all')

  return (
    <Dialog open={isOpen} onOpenChange={() => !isSubmitting && onCancel()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? '새 브랜드 추가' : '브랜드 수정'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 브랜드명 */}
          <div className="space-y-2">
            <Label htmlFor="brand_name">브랜드명 *</Label>
            <Input
              id="brand_name"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="예: 스타벅스"
              required
            />
          </div>

          {/* 브랜드 코드 */}
          <div className="space-y-2">
            <Label htmlFor="brand_code">브랜드 코드</Label>
            <Input
              id="brand_code"
              value={brandCode}
              onChange={(e) => setBrandCode(e.target.value)}
              placeholder="기프티쇼 브랜드 코드 (선택)"
            />
            <p className="text-xs text-slate-500">
              기프티쇼 API에서 받은 브랜드 코드입니다.
            </p>
          </div>

          {/* 카테고리 */}
          <div className="space-y-2">
            <Label htmlFor="category">카테고리 *</Label>
            <Select
              value={category}
              onValueChange={(value) => setCategory(value as GiftCategory)}
            >
              <SelectTrigger>
                <SelectValue placeholder="카테고리 선택" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 활성 상태 */}
          <div className="flex items-center justify-between">
            <Label htmlFor="is_active">활성화</Label>
            <Switch
              id="is_active"
              checked={isActive}
              onCheckedChange={setIsActive}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              취소
            </Button>
            <Button type="submit" disabled={isSubmitting || !brandName.trim()}>
              {isSubmitting ? '저장 중...' : mode === 'create' ? '추가' : '저장'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}