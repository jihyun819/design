/**
 * CategoryForm Component
 *
 * 카테고리 생성/수정 폼
 *
 * SOLID 원칙:
 * - S: 카테고리 폼 UI와 유효성 검증만 담당
 * - O: 새 필드 추가 시 최소한의 수정
 * - I: 필요한 props만 받음
 */

'use client'

import { useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui-base/dialog'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { Textarea } from '@/components/ui-base/textarea'
import { Switch } from '@/components/ui-base/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui-base/select'
import { ProductCategory, ProductCategoryFormData, SectionType } from '@/types/admin'

// 섹션 타입 옵션
const SECTION_TYPE_OPTIONS: { value: SectionType; label: string }[] = [
  { value: 'yearly', label: '신년운세 (yearly)' },
  { value: 'basic', label: '기본 사주 (basic)' },
  { value: 'wealth', label: '재물운 (wealth)' },
  { value: 'career', label: '직업운 (career)' },
  { value: 'love', label: '애정운 (love)' },
  { value: 'health', label: '건강운 (health)' },
]

interface CategoryFormProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  category?: ProductCategory | null
  isSubmitting: boolean
  onSubmit: (data: ProductCategoryFormData) => void
  onCancel: () => void
}

export function CategoryForm({
  isOpen,
  mode,
  category,
  isSubmitting,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductCategoryFormData>({
    defaultValues: {
      name: '',
      description: '',
      icon_url: '',
      display_order: 0,
      is_active: true,
      price: 0,
      discount_price: null,
      timer_duration_minutes: 60,
      is_featured: false,
      section_type: null,
    },
  })

  // 편집 모드일 때 초기값 설정
  useEffect(() => {
    if (mode === 'edit' && category) {
      reset({
        name: category.name,
        description: category.description || '',
        icon_url: category.icon_url || '',
        display_order: category.display_order,
        is_active: category.is_active,
        price: category.price || 0,
        discount_price: category.discount_price || null,
        timer_duration_minutes: category.timer_duration_minutes || 60,
        is_featured: category.is_featured || false,
        section_type: category.section_type || null,
      })
    } else if (mode === 'create') {
      reset({
        name: '',
        description: '',
        icon_url: '',
        display_order: 0,
        is_active: true,
        price: 0,
        discount_price: null,
        timer_duration_minutes: 60,
        is_featured: false,
        section_type: null,
      })
    }
  }, [mode, category, reset])

  const iconUrl = watch('icon_url')
  const isActive = watch('is_active')
  const isFeatured = watch('is_featured')
  const price = watch('price')
  const discountPrice = watch('discount_price')
  const sectionType = watch('section_type')

  // 할인율 계산
  const discountRate = price && discountPrice
    ? Math.round((1 - discountPrice / price) * 100)
    : 0

  const handleFormSubmit = (data: ProductCategoryFormData) => {
    // Trim values
    const cleanedData: ProductCategoryFormData = {
      name: data.name.trim(),
      description: data.description?.trim() || null,
      icon_url: data.icon_url?.trim() || null,
      display_order: Number(data.display_order) || 0,
      is_active: data.is_active ?? true,
      price: Number(data.price) || 0,
      discount_price: data.discount_price ? Number(data.discount_price) : null,
      timer_duration_minutes: Number(data.timer_duration_minutes) || 60,
      is_featured: data.is_featured ?? false,
      section_type: data.section_type || null,
    }

    onSubmit(cleanedData)
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onCancel()}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? '새 상품 추가' : '상품 수정'}</DialogTitle>
          <DialogDescription>
            {mode === 'create'
              ? '새로운 상품을 추가합니다.'
              : '상품 정보를 수정합니다.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          {/* 상품명 (필수) */}
          <div className="space-y-2">
            <Label htmlFor="name">
              상품명 <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              placeholder="예: 2026년 신년운세"
              {...register('name', {
                required: '상품명은 필수입니다.',
                minLength: {
                  value: 1,
                  message: '상품명을 입력해주세요.',
                },
                maxLength: {
                  value: 50,
                  message: '상품명은 50자 이하로 입력해주세요.',
                },
              })}
              disabled={isSubmitting}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>

          {/* 설명 */}
          <div className="space-y-2">
            <Label htmlFor="description">설명</Label>
            <Textarea
              id="description"
              placeholder="카테고리에 대한 간단한 설명 (선택)"
              rows={3}
              {...register('description', {
                maxLength: {
                  value: 200,
                  message: '설명은 200자 이하로 입력해주세요.',
                },
              })}
              disabled={isSubmitting}
            />
            {errors.description && (
              <p className="text-sm text-red-500">{errors.description.message}</p>
            )}
          </div>

          {/* 아이콘 (이모지) */}
          <div className="space-y-2">
            <Label htmlFor="icon_url">아이콘 (이모지)</Label>
            <div className="flex gap-2 items-center">
              <Input
                id="icon_url"
                placeholder="예: 🔮"
                maxLength={2}
                {...register('icon_url', {
                  maxLength: {
                    value: 2,
                    message: '이모지 1개만 입력 가능합니다.',
                  },
                })}
                disabled={isSubmitting}
                className="flex-1"
              />
              {iconUrl && (
                <div className="text-3xl size-12 flex items-center justify-center border rounded-md bg-slate-50">
                  {iconUrl}
                </div>
              )}
            </div>
            <p className="text-sm text-slate-500">이모지 1개를 입력하세요 (선택)</p>
            {errors.icon_url && <p className="text-sm text-red-500">{errors.icon_url.message}</p>}
          </div>

          {/* 표시 순서 */}
          <div className="space-y-2">
            <Label htmlFor="display_order">표시 순서</Label>
            <Input
              id="display_order"
              type="number"
              min={0}
              placeholder="0"
              {...register('display_order', {
                valueAsNumber: true,
                min: {
                  value: 0,
                  message: '0 이상의 숫자를 입력해주세요.',
                },
              })}
              disabled={isSubmitting}
            />
            <p className="text-sm text-slate-500">숫자가 작을수록 먼저 표시됩니다 (기본값: 0)</p>
            {errors.display_order && (
              <p className="text-sm text-red-500">{errors.display_order.message}</p>
            )}
          </div>

          {/* 가격 설정 */}
          <div className="rounded-lg border border-slate-200 p-4 space-y-4 bg-slate-50">
            <h4 className="font-medium text-slate-800">가격 설정</h4>

            <div className="grid grid-cols-2 gap-4">
              {/* 정가 */}
              <div className="space-y-2">
                <Label htmlFor="price" className="text-slate-700">
                  정가 <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="price"
                    type="number"
                    min={0}
                    placeholder="39600"
                    {...register('price', {
                      valueAsNumber: true,
                      required: '정가는 필수입니다.',
                      min: {
                        value: 0,
                        message: '0 이상의 숫자를 입력해주세요.',
                      },
                    })}
                    disabled={isSubmitting}
                    className="pr-8 bg-white text-slate-900"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">원</span>
                </div>
                {errors.price && <p className="text-sm text-red-500">{errors.price.message}</p>}
              </div>

              {/* 할인가 */}
              <div className="space-y-2">
                <Label htmlFor="discount_price" className="text-slate-700">할인가</Label>
                <div className="relative">
                  <Input
                    id="discount_price"
                    type="number"
                    min={0}
                    placeholder="19800"
                    {...register('discount_price', {
                      valueAsNumber: true,
                      min: {
                        value: 0,
                        message: '0 이상의 숫자를 입력해주세요.',
                      },
                    })}
                    disabled={isSubmitting}
                    className="pr-8 bg-white text-slate-900"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">원</span>
                </div>
                {errors.discount_price && <p className="text-sm text-red-500">{errors.discount_price.message}</p>}
              </div>
            </div>

            {/* 할인율 표시 */}
            {discountRate > 0 && (
              <p className="text-sm text-violet-600 font-medium">
                {discountRate}% 할인 적용
              </p>
            )}
          </div>

          {/* 보고서 타입 (section_type) */}
          <div className="space-y-2">
            <Label htmlFor="section_type" className="text-slate-700">
              보고서 타입 <span className="text-red-500">*</span>
            </Label>
            <Select
              value={sectionType || ''}
              onValueChange={(value) => setValue('section_type', value as SectionType)}
              disabled={isSubmitting}
            >
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="보고서 타입 선택" />
              </SelectTrigger>
              <SelectContent>
                {SECTION_TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-slate-500">
              백엔드에서 생성되는 보고서의 종류를 결정합니다
            </p>
          </div>

          {/* 타이머 설정 */}
          <div className="space-y-2">
            <Label htmlFor="timer_duration_minutes" className="text-slate-700">타이머 지속 시간</Label>
            <div className="flex items-center gap-2">
              <Input
                id="timer_duration_minutes"
                type="number"
                min={1}
                max={120}
                placeholder="60"
                {...register('timer_duration_minutes', {
                  valueAsNumber: true,
                  min: {
                    value: 1,
                    message: '최소 1분 이상이어야 합니다.',
                  },
                  max: {
                    value: 120,
                    message: '최대 120분까지 설정 가능합니다.',
                  },
                })}
                disabled={isSubmitting}
                className="w-24 bg-white text-slate-900"
              />
              <span className="text-sm text-slate-600">분</span>
            </div>
            <p className="text-sm text-slate-500">할인 타이머 지속 시간 (1~120분)</p>
            {errors.timer_duration_minutes && (
              <p className="text-sm text-red-500">{errors.timer_duration_minutes.message}</p>
            )}
          </div>

          {/* 상태 토글들 */}
          <div className="space-y-3">
            {/* 메인 상품 */}
            <div className="flex items-center justify-between rounded-lg border p-4 bg-violet-50 border-violet-200">
              <div className="space-y-0.5">
                <Label htmlFor="is_featured" className="text-violet-800 font-medium">메인 상품</Label>
                <p className="text-sm text-violet-600">홈 랜딩 페이지에 이 상품이 표시됩니다</p>
              </div>
              <Switch
                id="is_featured"
                checked={isFeatured}
                onCheckedChange={(checked) => setValue('is_featured', checked)}
                disabled={isSubmitting}
              />
            </div>

            {/* 활성 상태 */}
            <div className="flex items-center justify-between rounded-lg border border-slate-200 p-4 bg-white">
              <div className="space-y-0.5">
                <Label htmlFor="is_active" className="text-slate-700 font-medium">활성 상태</Label>
                <p className="text-sm text-slate-500">비활성 시 사용자에게 표시되지 않습니다</p>
              </div>
              <Switch
                id="is_active"
                checked={isActive}
                onCheckedChange={(checked) => setValue('is_active', checked)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Footer */}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
              취소
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              {mode === 'create' ? '추가' : '수정'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
