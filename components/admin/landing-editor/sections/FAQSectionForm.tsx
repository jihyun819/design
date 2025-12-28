/**
 * FAQ Section Form Component
 *
 * FAQ 섹션 편집 폼
 * - 질문/답변 배열 (최대 10개)
 * - 동적 추가/삭제
 */

'use client'

import { useFormContext, useFieldArray } from 'react-hook-form'
import { Plus, GripVertical, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Textarea } from '@/components/ui-base/textarea'
import { Label } from '@/components/ui-base/label'
import { Card } from '@/components/ui-base/card'

import { LandingContentFormData } from '@/types/admin/landing-editor'

export function FAQSectionForm() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<LandingContentFormData>()

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'faq',
  })

  const handleAddFAQ = () => {
    if (fields.length >= 10) return
    append({ question: '', answer: '' })
  }

  return (
    <div className="space-y-4">
      {/* FAQ 항목 리스트 */}
      {fields.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed rounded-lg bg-slate-50">
          <p className="text-muted-foreground mb-2">FAQ 항목이 없습니다</p>
          <Button type="button" variant="outline" size="sm" onClick={handleAddFAQ}>
            <Plus className="size-4 mr-1" />
            첫 FAQ 추가
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {fields.map((field, index) => (
            <Card key={field.id} className="p-4">
              <div className="flex items-start gap-3">
                {/* 드래그 핸들 (향후 DnD 확장) */}
                <div className="pt-2 cursor-move opacity-50">
                  <GripVertical className="size-5" />
                </div>

                <div className="flex-1 space-y-3">
                  {/* 질문 입력 */}
                  <div className="space-y-1">
                    <Label htmlFor={`faq.${index}.question`}>
                      질문 {index + 1} <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      {...register(`faq.${index}.question`, {
                        required: '질문을 입력해주세요',
                        maxLength: {
                          value: 200,
                          message: '질문은 200자 이내로 입력해주세요',
                        },
                      })}
                      placeholder="예: 출생시간을 모르면 어떻게 하나요?"
                    />
                    {errors.faq?.[index]?.question && (
                      <p className="text-xs text-destructive">
                        {errors.faq[index]?.question?.message}
                      </p>
                    )}
                  </div>

                  {/* 답변 입력 */}
                  <div className="space-y-1">
                    <Label htmlFor={`faq.${index}.answer`}>
                      답변 <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      {...register(`faq.${index}.answer`, {
                        required: '답변을 입력해주세요',
                        maxLength: {
                          value: 1000,
                          message: '답변은 1000자 이내로 입력해주세요',
                        },
                      })}
                      placeholder="답변 내용을 입력하세요"
                      rows={3}
                    />
                    {errors.faq?.[index]?.answer && (
                      <p className="text-xs text-destructive">
                        {errors.faq[index]?.answer?.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* 삭제 버튼 */}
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

      {/* 추가 버튼 */}
      {fields.length > 0 && fields.length < 10 && (
        <Button type="button" variant="outline" onClick={handleAddFAQ} className="w-full">
          <Plus className="size-4 mr-2" />
          FAQ 항목 추가 ({fields.length}/10)
        </Button>
      )}

      {fields.length >= 10 && (
        <p className="text-xs text-muted-foreground text-center">
          최대 10개까지 추가할 수 있습니다
        </p>
      )}
    </div>
  )
}
