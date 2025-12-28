/**
 * StepsForm Component
 *
 * 단계 섹션 편집 폼 (report_structure용)
 * - title (제목)
 * - subtitle (부제목)
 * - steps[] (단계 배열)
 *   - number (번호)
 *   - icon (아이콘/이모지)
 *   - title (제목)
 *   - description (설명)
 *   - highlight (하이라이트, optional)
 *
 * @see types/landing-sections.ts StepsContent
 */

'use client'

import { useFormContext, useFieldArray, useWatch } from 'react-hook-form'
import { Plus, GripVertical, Trash2, ChevronUp, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Textarea } from '@/components/ui-base/textarea'
import { Label } from '@/components/ui-base/label'
import { Card } from '@/components/ui-base/card'

import { useState } from 'react'
import type { StepsContent } from '@/types/landing-sections'

interface StepsFormData {
  content: StepsContent
}

export function StepsForm() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<StepsFormData>()

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'content.steps',
  })

  // 접기/펼치기 상태 관리
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>({})

  const toggleExpand = (index: number) => {
    setExpandedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }))
  }

  const handleAddStep = () => {
    append({
      number: fields.length + 1,
      icon: '',
      title: '',
      description: '',
      highlight: '',
    })
    // 새로 추가된 항목은 펼쳐진 상태로
    setExpandedItems((prev) => ({
      ...prev,
      [fields.length]: true,
    }))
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
            required: '제목을 입력해주세요',
            maxLength: { value: 100, message: '100자 이내로 입력해주세요' },
          })}
          placeholder="예: 리포트 구성"
        />
        {errors.content?.title && (
          <p className="text-xs text-destructive">{errors.content.title.message}</p>
        )}
      </div>

      {/* Subtitle */}
      <div className="space-y-2">
        <Label htmlFor="subtitle">
          섹션 부제목 <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="subtitle"
          {...register('content.subtitle', {
            required: '부제목을 입력해주세요',
            maxLength: { value: 300, message: '300자 이내로 입력해주세요' },
          })}
          placeholder="섹션 부제목을 입력하세요"
          rows={2}
        />
        {errors.content?.subtitle && (
          <p className="text-xs text-destructive">{errors.content.subtitle.message}</p>
        )}
      </div>

      {/* Steps Array */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>단계 항목</Label>
          <Button type="button" variant="outline" size="sm" onClick={handleAddStep}>
            <Plus className="size-4 mr-1" />
            단계 추가
          </Button>
        </div>

        {fields.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed rounded-lg bg-slate-50">
            <p className="text-muted-foreground mb-2">단계 항목이 없습니다</p>
            <Button type="button" variant="outline" size="sm" onClick={handleAddStep}>
              <Plus className="size-4 mr-1" />
              첫 단계 추가
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {fields.map((field, index) => {
              const isExpanded = expandedItems[index] ?? true

              return (
                <Card key={field.id} className="overflow-hidden">
                  {/* Header - 접기/펼치기 */}
                  <div
                    className="flex items-center gap-3 p-4 cursor-pointer hover:bg-slate-50"
                    onClick={() => toggleExpand(index)}
                  >
                    <div className="cursor-move opacity-50" onClick={(e) => e.stopPropagation()}>
                      <GripVertical className="size-5" />
                    </div>

                    <div className="flex-1 flex items-center gap-2">
                      <StepIcon stepIndex={index} />
                      <span className="font-mono text-sm text-muted-foreground">
                        Step {index + 1}
                      </span>
                      <StepTitle stepIndex={index} />
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        remove(index)
                      }}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>

                    {isExpanded ? (
                      <ChevronUp className="size-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="size-4 text-muted-foreground" />
                    )}
                  </div>

                  {/* Content - 펼쳐진 상태일 때만 */}
                  {isExpanded && (
                    <div className="p-4 pt-0 border-t space-y-4">
                      <div className="grid grid-cols-3 gap-4">
                        {/* Number */}
                        <div className="space-y-1">
                          <Label htmlFor={`content.steps.${index}.number`}>번호</Label>
                          <Input
                            type="number"
                            {...register(`content.steps.${index}.number`, {
                              valueAsNumber: true,
                              required: '번호를 입력해주세요',
                              min: { value: 1, message: '1 이상이어야 합니다' },
                            })}
                            placeholder="1"
                            className="w-20"
                          />
                          {errors.content?.steps?.[index]?.number && (
                            <p className="text-xs text-destructive">
                              {errors.content.steps[index]?.number?.message}
                            </p>
                          )}
                        </div>

                        {/* Icon */}
                        <div className="space-y-1">
                          <Label htmlFor={`content.steps.${index}.icon`}>
                            아이콘 <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            {...register(`content.steps.${index}.icon`, {
                              required: '아이콘을 입력해주세요',
                            })}
                            placeholder="이모지 입력"
                            className="w-24"
                          />
                          <p className="text-xs text-muted-foreground">이모지 사용</p>
                          {errors.content?.steps?.[index]?.icon && (
                            <p className="text-xs text-destructive">
                              {errors.content.steps[index]?.icon?.message}
                            </p>
                          )}
                        </div>

                        {/* Title */}
                        <div className="space-y-1">
                          <Label htmlFor={`content.steps.${index}.title`}>
                            제목 <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            {...register(`content.steps.${index}.title`, {
                              required: '제목을 입력해주세요',
                              maxLength: { value: 50, message: '50자 이내로 입력해주세요' },
                            })}
                            placeholder="단계 제목"
                          />
                          {errors.content?.steps?.[index]?.title && (
                            <p className="text-xs text-destructive">
                              {errors.content.steps[index]?.title?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Description */}
                      <div className="space-y-1">
                        <Label htmlFor={`content.steps.${index}.description`}>
                          설명 <span className="text-destructive">*</span>
                        </Label>
                        <Textarea
                          {...register(`content.steps.${index}.description`, {
                            required: '설명을 입력해주세요',
                            maxLength: { value: 500, message: '500자 이내로 입력해주세요' },
                          })}
                          placeholder="단계에 대한 상세 설명"
                          rows={3}
                        />
                        {errors.content?.steps?.[index]?.description && (
                          <p className="text-xs text-destructive">
                            {errors.content.steps[index]?.description?.message}
                          </p>
                        )}
                      </div>

                      {/* Highlight (Optional) */}
                      <div className="space-y-1">
                        <Label htmlFor={`content.steps.${index}.highlight`}>
                          하이라이트
                        </Label>
                        <Input
                          {...register(`content.steps.${index}.highlight`, {
                            maxLength: { value: 100, message: '100자 이내로 입력해주세요' },
                          })}
                          placeholder="강조할 문구 (선택)"
                        />
                        <p className="text-xs text-muted-foreground">
                          카드에 강조 표시할 문구입니다 (선택사항)
                        </p>
                        {errors.content?.steps?.[index]?.highlight && (
                          <p className="text-xs text-destructive">
                            {errors.content.steps[index]?.highlight?.message}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * 단계 아이콘 표시 컴포넌트 (watch 사용)
 */
function StepIcon({ stepIndex }: { stepIndex: number }) {
  const { control } = useFormContext<StepsFormData>()
  const icon = useWatch({
    control,
    name: `content.steps.${stepIndex}.icon`,
  })

  return <span className="text-lg">{icon || '?'}</span>
}

/**
 * 단계 제목 표시 컴포넌트 (watch 사용)
 */
function StepTitle({ stepIndex }: { stepIndex: number }) {
  const { control } = useFormContext<StepsFormData>()
  const title = useWatch({
    control,
    name: `content.steps.${stepIndex}.title`,
  })

  return (
    <span className="font-medium truncate">
      {title || '(제목 없음)'}
    </span>
  )
}
