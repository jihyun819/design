/**
 * Hero Section Form Component
 *
 * Hero 섹션 편집 폼
 * - 제목, 부제, 설명
 * - 이미지 URL 배열 (최대 3개)
 */

'use client'

import { useFormContext } from 'react-hook-form'
import { Trash2, Plus } from 'lucide-react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Textarea } from '@/components/ui-base/textarea'
import { Label } from '@/components/ui-base/label'

import { LandingContentFormData } from '@/types/admin/landing-editor'

export function HeroSectionForm() {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<LandingContentFormData>()

  const images = watch('hero.images') || []

  const addImage = () => {
    if (images.length >= 3) return
    setValue('hero.images', [...images, ''], { shouldDirty: true })
  }

  const removeImage = (index: number) => {
    setValue(
      'hero.images',
      images.filter((_, i) => i !== index),
      { shouldDirty: true }
    )
  }

  const updateImage = (index: number, value: string) => {
    const newImages = [...images]
    newImages[index] = value
    setValue('hero.images', newImages, { shouldDirty: true })
  }

  return (
    <div className="space-y-4">
      {/* 제목 */}
      <div className="space-y-2">
        <Label htmlFor="hero-title">
          메인 제목 <span className="text-destructive">*</span>
        </Label>
        <Input
          id="hero-title"
          {...register('hero.title', {
            required: '제목을 입력해주세요',
            maxLength: { value: 50, message: '제목은 50자 이내로 입력해주세요' },
          })}
          placeholder="예: 당신만의 운명을 알아보세요"
        />
        {errors.hero?.title && (
          <p className="text-xs text-destructive">{errors.hero.title.message}</p>
        )}
      </div>

      {/* 부제 */}
      <div className="space-y-2">
        <Label htmlFor="hero-subtitle">부제목</Label>
        <Input
          id="hero-subtitle"
          {...register('hero.subtitle', {
            maxLength: { value: 100, message: '부제목은 100자 이내로 입력해주세요' },
          })}
          placeholder="예: AI 기반 정확한 사주 분석"
        />
        {errors.hero?.subtitle && (
          <p className="text-xs text-destructive">{errors.hero.subtitle.message}</p>
        )}
      </div>

      {/* 설명 */}
      <div className="space-y-2">
        <Label htmlFor="hero-description">설명</Label>
        <Textarea
          id="hero-description"
          {...register('hero.description', {
            maxLength: { value: 300, message: '설명은 300자 이내로 입력해주세요' },
          })}
          placeholder="서비스 소개 및 주요 특징을 설명하세요"
          rows={4}
        />
        {errors.hero?.description && (
          <p className="text-xs text-destructive">{errors.hero.description.message}</p>
        )}
      </div>

      {/* 이미지 URL 배열 */}
      <div className="space-y-2">
        <Label>배경 이미지 (최대 3개)</Label>
        <div className="space-y-2">
          {images.map((url, index) => (
            <div key={index} className="flex gap-2">
              <Input
                value={url}
                onChange={(e) => updateImage(index, e.target.value)}
                placeholder="이미지 URL을 입력하세요"
                className="flex-1"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeImage(index)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
        {images.length < 3 && (
          <Button type="button" variant="outline" size="sm" onClick={addImage} className="w-full">
            <Plus className="size-4 mr-1" />
            이미지 추가 ({images.length}/3)
          </Button>
        )}
      </div>
    </div>
  )
}
