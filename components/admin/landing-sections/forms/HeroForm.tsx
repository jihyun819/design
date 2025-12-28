/**
 * HeroForm Component
 *
 * Hero 섹션 편집 폼
 * - headline (제목)
 * - subheadline (부제목)
 * - cta_text (CTA 버튼 텍스트)
 * - images[] (이미지 배열)
 *
 * @see types/landing-sections.ts HeroContent
 */

'use client'

import { useFormContext, useFieldArray, Controller } from 'react-hook-form'
import { Plus, GripVertical, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Textarea } from '@/components/ui-base/textarea'
import { Label } from '@/components/ui-base/label'
import { Card } from '@/components/ui-base/card'

import { ImageUploader } from '@/components/admin/ImageUploader'
import type { HeroContent } from '@/types/landing-sections'

interface HeroFormData {
  content: HeroContent
}

export function HeroForm() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<HeroFormData>()

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'content.images',
  })

  const handleAddImage = () => {
    append({ url: '', alt: '', order: fields.length + 1 })
  }

  return (
    <div className="space-y-6">
      {/* Headline */}
      <div className="space-y-2">
        <Label htmlFor="headline">
          메인 제목 <span className="text-destructive">*</span>
        </Label>
        <Input
          id="headline"
          {...register('content.headline', {
            required: '메인 제목을 입력해주세요',
            maxLength: { value: 100, message: '100자 이내로 입력해주세요' },
          })}
          placeholder="예: 2026년, 당신의 운명이 시작됩니다"
        />
        {errors.content?.headline && (
          <p className="text-xs text-destructive">{errors.content.headline.message}</p>
        )}
      </div>

      {/* Subheadline */}
      <div className="space-y-2">
        <Label htmlFor="subheadline">
          부제목 <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="subheadline"
          {...register('content.subheadline', {
            required: '부제목을 입력해주세요',
            maxLength: { value: 300, message: '300자 이내로 입력해주세요' },
          })}
          placeholder="서비스의 핵심 가치나 설명을 입력하세요"
          rows={3}
        />
        {errors.content?.subheadline && (
          <p className="text-xs text-destructive">{errors.content.subheadline.message}</p>
        )}
      </div>

      {/* CTA Text */}
      <div className="space-y-2">
        <Label htmlFor="cta_text">
          CTA 버튼 텍스트 <span className="text-destructive">*</span>
        </Label>
        <Input
          id="cta_text"
          {...register('content.cta_text', {
            required: 'CTA 버튼 텍스트를 입력해주세요',
            maxLength: { value: 30, message: '30자 이내로 입력해주세요' },
          })}
          placeholder="예: 내 운세 확인하기"
        />
        {errors.content?.cta_text && (
          <p className="text-xs text-destructive">{errors.content.cta_text.message}</p>
        )}
      </div>

      {/* Images Array */}
      <div className="space-y-3">
        <Label>배경 이미지</Label>
        <p className="text-sm text-muted-foreground">
          히어로 섹션에 표시할 배경 이미지를 추가하세요
        </p>

        {fields.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed rounded-lg bg-slate-50">
            <p className="text-muted-foreground mb-2">이미지가 없습니다</p>
            <Button type="button" variant="outline" size="sm" onClick={handleAddImage}>
              <Plus className="size-4 mr-1" />
              첫 이미지 추가
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {fields.map((field, index) => (
              <Card key={field.id} className="p-4">
                <div className="flex items-start gap-3">
                  {/* Drag Handle */}
                  <div className="pt-2 cursor-move opacity-50">
                    <GripVertical className="size-5" />
                  </div>

                  <div className="flex-1 space-y-3">
                    {/* Image Upload */}
                    <Controller
                      name={`content.images.${index}.url`}
                      control={control}
                      rules={{ required: '이미지를 업로드해주세요' }}
                      render={({ field: urlField }) => (
                        <ImageUploader
                          label={`이미지 ${index + 1}`}
                          value={urlField.value}
                          onChange={urlField.onChange}
                          bucket="landing-images"
                          folder="hero"
                          error={errors.content?.images?.[index]?.url?.message}
                        />
                      )}
                    />

                    {/* Alt */}
                    <div className="space-y-1">
                      <Label htmlFor={`content.images.${index}.alt`}>대체 텍스트</Label>
                      <Input
                        {...register(`content.images.${index}.alt`, {
                          maxLength: { value: 100, message: '100자 이내로 입력해주세요' },
                        })}
                        placeholder="이미지 설명 (접근성용)"
                      />
                      {errors.content?.images?.[index]?.alt && (
                        <p className="text-xs text-destructive">
                          {errors.content.images[index]?.alt?.message}
                        </p>
                      )}
                    </div>

                    {/* Order */}
                    <div className="space-y-1">
                      <Label htmlFor={`content.images.${index}.order`}>순서</Label>
                      <Input
                        type="number"
                        {...register(`content.images.${index}.order`, {
                          valueAsNumber: true,
                          min: { value: 1, message: '1 이상이어야 합니다' },
                        })}
                        placeholder="1"
                        className="w-24"
                      />
                      {errors.content?.images?.[index]?.order && (
                        <p className="text-xs text-destructive">
                          {errors.content.images[index]?.order?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Delete Button */}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {fields.length > 0 && (
          <Button type="button" variant="outline" onClick={handleAddImage} className="w-full">
            <Plus className="size-4 mr-2" />
            이미지 추가
          </Button>
        )}
      </div>
    </div>
  )
}
