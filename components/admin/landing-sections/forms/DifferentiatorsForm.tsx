/**
 * DifferentiatorsForm Component
 *
 * 차별점 섹션 편집 폼
 * - title (제목)
 * - subtitle (부제목)
 * - items[] (차별점 항목 배열)
 *   - number (번호)
 *   - title (제목)
 *   - subtitle (부제목)
 *   - description (설명)
 *   - points[] (중첩 포인트 배열)
 *
 * @see types/landing-sections.ts DifferentiatorsContent
 */

'use client'

import { useFormContext, useFieldArray, useWatch } from 'react-hook-form'
import { Plus, Trash2, GripVertical, ChevronUp, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Textarea } from '@/components/ui-base/textarea'
import { Label } from '@/components/ui-base/label'
import { Card } from '@/components/ui-base/card'

import { useState } from 'react'
import type { DifferentiatorsContent } from '@/types/landing-sections'

interface DifferentiatorsFormData {
  content: DifferentiatorsContent
}

/**
 * 중첩된 points 배열 관리 컴포넌트
 */
function PointsFieldArray({ itemIndex }: { itemIndex: number }) {
  const { register, control, formState: { errors } } = useFormContext<DifferentiatorsFormData>()

  const { fields, append, remove } = useFieldArray({
    control,
    name: `content.items.${itemIndex}.points` as 'content.items',
  })

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm">세부 포인트</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append('' as unknown as { id: string; number: number; title: string; subtitle: string; description: string; points: string[] })}
        >
          <Plus className="size-3 mr-1" />
          추가
        </Button>
      </div>

      {fields.length > 0 && (
        <div className="space-y-2 pl-4 border-l-2 border-slate-200">
          {fields.map((field, pointIndex) => (
            <div key={field.id} className="flex gap-2">
              <Input
                {...register(`content.items.${itemIndex}.points.${pointIndex}`, {
                  required: '포인트를 입력해주세요',
                  maxLength: { value: 200, message: '200자 이내로 입력해주세요' },
                })}
                placeholder={`포인트 ${pointIndex + 1}`}
                className="flex-1"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => remove(pointIndex)}
                className="text-destructive hover:text-destructive size-9"
              >
                <Trash2 className="size-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {fields.length === 0 && (
        <p className="text-xs text-muted-foreground pl-4">
          세부 포인트가 없습니다
        </p>
      )}
    </div>
  )
}

export function DifferentiatorsForm() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<DifferentiatorsFormData>()

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'content.items',
  })

  // 접기/펼치기 상태 관리
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>({})

  const toggleExpand = (index: number) => {
    setExpandedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }))
  }

  const handleAddItem = () => {
    append({
      id: `diff-${Date.now()}`,
      number: fields.length + 1,
      title: '',
      subtitle: '',
      description: '',
      points: [],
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
          placeholder="예: 럭키베리만의 차별점"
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

      {/* Items Array */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>차별점 항목</Label>
          <Button type="button" variant="outline" size="sm" onClick={handleAddItem}>
            <Plus className="size-4 mr-1" />
            항목 추가
          </Button>
        </div>

        {fields.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed rounded-lg bg-slate-50">
            <p className="text-muted-foreground mb-2">차별점 항목이 없습니다</p>
            <Button type="button" variant="outline" size="sm" onClick={handleAddItem}>
              <Plus className="size-4 mr-1" />
              첫 항목 추가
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
                      <span className="font-mono text-sm text-muted-foreground">
                        #{index + 1}
                      </span>
                      <ItemTitle itemIndex={index} />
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
                      <div className="grid grid-cols-2 gap-4">
                        {/* Number */}
                        <div className="space-y-1">
                          <Label htmlFor={`content.items.${index}.number`}>번호</Label>
                          <Input
                            type="number"
                            {...register(`content.items.${index}.number`, {
                              valueAsNumber: true,
                              required: '번호를 입력해주세요',
                              min: { value: 1, message: '1 이상이어야 합니다' },
                            })}
                            placeholder="1"
                            className="w-24"
                          />
                          {errors.content?.items?.[index]?.number && (
                            <p className="text-xs text-destructive">
                              {errors.content.items[index]?.number?.message}
                            </p>
                          )}
                        </div>

                        {/* Title */}
                        <div className="space-y-1">
                          <Label htmlFor={`content.items.${index}.title`}>
                            제목 <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            {...register(`content.items.${index}.title`, {
                              required: '제목을 입력해주세요',
                              maxLength: { value: 50, message: '50자 이내로 입력해주세요' },
                            })}
                            placeholder="차별점 제목"
                          />
                          {errors.content?.items?.[index]?.title && (
                            <p className="text-xs text-destructive">
                              {errors.content.items[index]?.title?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Subtitle */}
                      <div className="space-y-1">
                        <Label htmlFor={`content.items.${index}.subtitle`}>
                          부제목 <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          {...register(`content.items.${index}.subtitle`, {
                            required: '부제목을 입력해주세요',
                            maxLength: { value: 100, message: '100자 이내로 입력해주세요' },
                          })}
                          placeholder="차별점 부제목"
                        />
                        {errors.content?.items?.[index]?.subtitle && (
                          <p className="text-xs text-destructive">
                            {errors.content.items[index]?.subtitle?.message}
                          </p>
                        )}
                      </div>

                      {/* Description */}
                      <div className="space-y-1">
                        <Label htmlFor={`content.items.${index}.description`}>
                          설명 <span className="text-destructive">*</span>
                        </Label>
                        <Textarea
                          {...register(`content.items.${index}.description`, {
                            required: '설명을 입력해주세요',
                            maxLength: { value: 500, message: '500자 이내로 입력해주세요' },
                          })}
                          placeholder="차별점에 대한 상세 설명"
                          rows={3}
                        />
                        {errors.content?.items?.[index]?.description && (
                          <p className="text-xs text-destructive">
                            {errors.content.items[index]?.description?.message}
                          </p>
                        )}
                      </div>

                      {/* Nested Points */}
                      <PointsFieldArray itemIndex={index} />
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
 * 아이템 제목 표시 컴포넌트 (watch 사용)
 */
function ItemTitle({ itemIndex }: { itemIndex: number }) {
  const { control } = useFormContext<DifferentiatorsFormData>()
  const title = useWatch({
    control,
    name: `content.items.${itemIndex}.title`,
  })

  return (
    <span className="font-medium truncate">
      {title || '(제목 없음)'}
    </span>
  )
}
