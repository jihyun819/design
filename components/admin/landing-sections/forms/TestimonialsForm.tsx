/**
 * TestimonialsForm Component
 *
 * Testimonials 섹션 편집 폼
 * - title (제목)
 * - subtitle (부제목)
 * - items[] (후기 배열)
 *
 * @see types/landing-sections.ts TestimonialsContent
 */

'use client'

import { useFormContext, useFieldArray } from 'react-hook-form'
import { Quote, Plus, GripVertical, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Textarea } from '@/components/ui-base/textarea'
import { Label } from '@/components/ui-base/label'
import { Card } from '@/components/ui-base/card'

import type { TestimonialsContent } from '@/types/landing-sections'
import { nanoid } from 'nanoid'

interface TestimonialsFormData {
  content: TestimonialsContent
}

export function TestimonialsForm() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<TestimonialsFormData>()

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'content.items',
  })

  const handleAddItem = () => {
    append({ id: nanoid(), highlight: '', quote: '', author: '' })
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">
          섹션 제목 <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          {...register('content.title', {
            required: '섹션 제목을 입력해주세요',
            maxLength: { value: 100, message: '100자 이내로 입력해주세요' },
          })}
          placeholder="예: 고객 후기"
        />
        {errors.content?.title && (
          <p className="text-xs text-destructive">{errors.content.title.message}</p>
        )}
      </div>

      {/* Subtitle */}
      <div className="space-y-2">
        <Label htmlFor="subtitle">
          부제목 <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="subtitle"
          {...register('content.subtitle', {
            required: '부제목을 입력해주세요',
            maxLength: { value: 300, message: '300자 이내로 입력해주세요' },
          })}
          placeholder="후기 섹션에 대한 설명을 입력하세요"
          rows={2}
        />
        {errors.content?.subtitle && (
          <p className="text-xs text-destructive">{errors.content.subtitle.message}</p>
        )}
      </div>

      {/* Testimonials Items Array */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Quote className="size-4 text-muted-foreground" />
          <Label>후기 목록</Label>
        </div>
        <p className="text-sm text-muted-foreground">
          고객 후기를 추가하세요 (강조 문구, 전체 내용, 작성자)
        </p>

        {fields.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed rounded-lg bg-slate-50 dark:bg-slate-900">
            <p className="text-muted-foreground mb-2">후기가 없습니다</p>
            <Button type="button" variant="outline" size="sm" onClick={handleAddItem}>
              <Plus className="size-4 mr-1" />
              첫 후기 추가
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
                    {/* Highlight */}
                    <div className="space-y-1">
                      <Label htmlFor={`content.items.${index}.highlight`}>
                        강조 문구 <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        {...register(`content.items.${index}.highlight`, {
                          required: '강조 문구를 입력해주세요',
                          maxLength: { value: 50, message: '50자 이내로 입력해주세요' },
                        })}
                        placeholder='예: "정확도에 깜짝 놀랐어요"'
                      />
                      {errors.content?.items?.[index]?.highlight && (
                        <p className="text-xs text-destructive">
                          {errors.content.items[index]?.highlight?.message}
                        </p>
                      )}
                    </div>

                    {/* Quote */}
                    <div className="space-y-1">
                      <Label htmlFor={`content.items.${index}.quote`}>
                        후기 전문 <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        {...register(`content.items.${index}.quote`, {
                          required: '후기 내용을 입력해주세요',
                          maxLength: { value: 500, message: '500자 이내로 입력해주세요' },
                        })}
                        placeholder="고객의 상세 후기 내용을 입력하세요"
                        rows={4}
                      />
                      {errors.content?.items?.[index]?.quote && (
                        <p className="text-xs text-destructive">
                          {errors.content.items[index]?.quote?.message}
                        </p>
                      )}
                    </div>

                    {/* Author */}
                    <div className="space-y-1">
                      <Label htmlFor={`content.items.${index}.author`}>
                        작성자 <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        {...register(`content.items.${index}.author`, {
                          required: '작성자를 입력해주세요',
                          maxLength: { value: 50, message: '50자 이내로 입력해주세요' },
                        })}
                        placeholder="예: 30대 직장인 김OO"
                      />
                      {errors.content?.items?.[index]?.author && (
                        <p className="text-xs text-destructive">
                          {errors.content.items[index]?.author?.message}
                        </p>
                      )}
                    </div>

                    {/* Hidden ID field */}
                    <input
                      type="hidden"
                      {...register(`content.items.${index}.id`)}
                    />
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
          <Button type="button" variant="outline" onClick={handleAddItem} className="w-full">
            <Plus className="size-4 mr-2" />
            후기 추가
          </Button>
        )}
      </div>
    </div>
  )
}
