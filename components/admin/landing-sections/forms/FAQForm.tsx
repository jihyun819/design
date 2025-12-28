/**
 * FAQForm Component
 *
 * FAQ 섹션 편집 폼
 * - title (제목)
 * - subtitle (부제목)
 * - items[] (FAQ 항목 배열)
 *
 * @see types/landing-sections.ts FAQContent
 */

'use client'

import { useFormContext, useFieldArray } from 'react-hook-form'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Textarea } from '@/components/ui-base/textarea'
import { Label } from '@/components/ui-base/label'
import { Card } from '@/components/ui-base/card'
import { HelpCircle, Plus, GripVertical, Trash2 } from 'lucide-react'
import type { FAQContent } from '@/types/landing-sections'
import { nanoid } from 'nanoid'

interface FAQFormData {
  content: FAQContent
}

export function FAQForm() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<FAQFormData>()

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'content.items',
  })

  const handleAddItem = () => {
    append({ id: nanoid(), question: '', answer: '', order: fields.length + 1 })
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
          placeholder="예: 자주 묻는 질문"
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
          placeholder="FAQ 섹션에 대한 설명을 입력하세요"
          rows={2}
        />
        {errors.content?.subtitle && (
          <p className="text-xs text-destructive">{errors.content.subtitle.message}</p>
        )}
      </div>

      {/* FAQ Items Array */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="size-4 text-muted-foreground" />
          <Label>FAQ 목록</Label>
        </div>
        <p className="text-sm text-muted-foreground">
          자주 묻는 질문과 답변을 추가하세요
        </p>

        {fields.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed rounded-lg bg-slate-50 dark:bg-slate-900">
            <p className="text-muted-foreground mb-2">FAQ가 없습니다</p>
            <Button type="button" variant="outline" size="sm" onClick={handleAddItem}>
              <Plus className="size-4 mr-1" />
              첫 FAQ 추가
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
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="font-medium">Q{index + 1}</span>
                    </div>

                    {/* Question */}
                    <div className="space-y-1">
                      <Label htmlFor={`content.items.${index}.question`}>
                        질문 <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        {...register(`content.items.${index}.question`, {
                          required: '질문을 입력해주세요',
                          maxLength: { value: 200, message: '200자 이내로 입력해주세요' },
                        })}
                        placeholder="예: 결제 후 리포트는 언제 받을 수 있나요?"
                      />
                      {errors.content?.items?.[index]?.question && (
                        <p className="text-xs text-destructive">
                          {errors.content.items[index]?.question?.message}
                        </p>
                      )}
                    </div>

                    {/* Answer */}
                    <div className="space-y-1">
                      <Label htmlFor={`content.items.${index}.answer`}>
                        답변 <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        {...register(`content.items.${index}.answer`, {
                          required: '답변을 입력해주세요',
                          maxLength: { value: 1000, message: '1000자 이내로 입력해주세요' },
                        })}
                        placeholder="질문에 대한 상세한 답변을 입력하세요"
                        rows={4}
                      />
                      {errors.content?.items?.[index]?.answer && (
                        <p className="text-xs text-destructive">
                          {errors.content.items[index]?.answer?.message}
                        </p>
                      )}
                    </div>

                    {/* Order */}
                    <div className="space-y-1">
                      <Label htmlFor={`content.items.${index}.order`}>표시 순서</Label>
                      <Input
                        type="number"
                        {...register(`content.items.${index}.order`, {
                          valueAsNumber: true,
                          min: { value: 1, message: '1 이상이어야 합니다' },
                        })}
                        placeholder="1"
                        className="w-24"
                      />
                      {errors.content?.items?.[index]?.order && (
                        <p className="text-xs text-destructive">
                          {errors.content.items[index]?.order?.message}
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
            FAQ 추가
          </Button>
        )}
      </div>
    </div>
  )
}
