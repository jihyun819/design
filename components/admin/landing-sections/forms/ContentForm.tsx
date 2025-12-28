/**
 * ContentForm Component
 *
 * Content 섹션 편집 폼 (empathy, problem1, problem2, report_preview 공용)
 * - title (제목)
 * - subtitle (부제목, optional)
 * - quotes[] (인용문 배열, optional)
 * - points[] (포인트 배열, optional)
 * - theme_examples[] (테마 예시 배열, optional)
 *
 * @see types/landing-sections.ts ContentSection
 */

'use client'

import { useFormContext, useFieldArray } from 'react-hook-form'
import { Plus, GripVertical, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Textarea } from '@/components/ui-base/textarea'
import { Label } from '@/components/ui-base/label'
import { Card } from '@/components/ui-base/card'
import { Checkbox } from '@/components/ui-base/checkbox'

import type { ContentSection } from '@/types/landing-sections'

interface ContentFormData {
  content: ContentSection
}

export function ContentForm() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<ContentFormData>()

  // Quotes array
  const {
    fields: quoteFields,
    append: appendQuote,
    remove: removeQuote,
  } = useFieldArray({
    control,
    name: 'content.quotes',
  })

  // Points array
  const {
    fields: pointFields,
    append: appendPoint,
    remove: removePoint,
  } = useFieldArray({
    control,
    name: 'content.points',
  })

  // Theme examples array
  const {
    fields: themeFields,
    append: appendTheme,
    remove: removeTheme,
  } = useFieldArray({
    control,
    name: 'content.theme_examples',
  })

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">
          제목 <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          {...register('content.title', {
            required: '제목을 입력해주세요',
            maxLength: { value: 100, message: '100자 이내로 입력해주세요' },
          })}
          placeholder="섹션 제목을 입력하세요"
        />
        {errors.content?.title && (
          <p className="text-xs text-destructive">{errors.content.title.message}</p>
        )}
      </div>

      {/* Subtitle */}
      <div className="space-y-2">
        <Label htmlFor="subtitle">부제목</Label>
        <Textarea
          id="subtitle"
          {...register('content.subtitle', {
            maxLength: { value: 300, message: '300자 이내로 입력해주세요' },
          })}
          placeholder="섹션 부제목을 입력하세요 (선택)"
          rows={2}
        />
        {errors.content?.subtitle && (
          <p className="text-xs text-destructive">{errors.content.subtitle.message}</p>
        )}
      </div>

      {/* Quotes Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>인용문</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => appendQuote({ text: '', emphasis: false })}
          >
            <Plus className="size-4 mr-1" />
            인용문 추가
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          섹션에 표시할 인용문을 추가하세요 (선택)
        </p>

        {quoteFields.length > 0 && (
          <div className="space-y-3">
            {quoteFields.map((field, index) => (
              <Card key={field.id} className="p-4">
                <div className="flex items-start gap-3">
                  <div className="pt-2 cursor-move opacity-50">
                    <GripVertical className="size-5" />
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="space-y-1">
                      <Label htmlFor={`content.quotes.${index}.text`}>
                        인용문 {index + 1}
                      </Label>
                      <Textarea
                        {...register(`content.quotes.${index}.text`, {
                          required: '인용문을 입력해주세요',
                          maxLength: { value: 500, message: '500자 이내로 입력해주세요' },
                        })}
                        placeholder="인용문 내용을 입력하세요"
                        rows={2}
                      />
                      {errors.content?.quotes?.[index]?.text && (
                        <p className="text-xs text-destructive">
                          {errors.content.quotes[index]?.text?.message}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`content.quotes.${index}.emphasis`}
                        {...register(`content.quotes.${index}.emphasis`)}
                      />
                      <Label
                        htmlFor={`content.quotes.${index}.emphasis`}
                        className="text-sm font-normal"
                      >
                        강조 표시
                      </Label>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeQuote(index)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Points Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>포인트</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => appendPoint({ title: '', description: '', isWrong: false })}
          >
            <Plus className="size-4 mr-1" />
            포인트 추가
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          섹션에서 강조할 포인트를 추가하세요 (선택)
        </p>

        {pointFields.length > 0 && (
          <div className="space-y-3">
            {pointFields.map((field, index) => (
              <Card key={field.id} className="p-4">
                <div className="flex items-start gap-3">
                  <div className="pt-2 cursor-move opacity-50">
                    <GripVertical className="size-5" />
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="space-y-1">
                      <Label htmlFor={`content.points.${index}.title`}>
                        포인트 제목 {index + 1}
                      </Label>
                      <Input
                        {...register(`content.points.${index}.title`, {
                          required: '포인트 제목을 입력해주세요',
                          maxLength: { value: 100, message: '100자 이내로 입력해주세요' },
                        })}
                        placeholder="포인트 제목"
                      />
                      {errors.content?.points?.[index]?.title && (
                        <p className="text-xs text-destructive">
                          {errors.content.points[index]?.title?.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`content.points.${index}.description`}>설명</Label>
                      <Textarea
                        {...register(`content.points.${index}.description`, {
                          required: '설명을 입력해주세요',
                          maxLength: { value: 300, message: '300자 이내로 입력해주세요' },
                        })}
                        placeholder="포인트 설명"
                        rows={2}
                      />
                      {errors.content?.points?.[index]?.description && (
                        <p className="text-xs text-destructive">
                          {errors.content.points[index]?.description?.message}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`content.points.${index}.isWrong`}
                        {...register(`content.points.${index}.isWrong`)}
                      />
                      <Label
                        htmlFor={`content.points.${index}.isWrong`}
                        className="text-sm font-normal"
                      >
                        잘못된 예시로 표시 (빨간색 X 표시)
                      </Label>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removePoint(index)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Theme Examples Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>테마 예시</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => appendTheme({ palace: '', palaceKorean: '', theme: '' })}
          >
            <Plus className="size-4 mr-1" />
            테마 예시 추가
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          유년명궁별 테마 예시를 추가하세요 (선택, report_preview용)
        </p>

        {themeFields.length > 0 && (
          <div className="space-y-3">
            {themeFields.map((field, index) => (
              <Card key={field.id} className="p-4">
                <div className="flex items-start gap-3">
                  <div className="pt-2 cursor-move opacity-50">
                    <GripVertical className="size-5" />
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label htmlFor={`content.theme_examples.${index}.palace`}>
                          궁 (영문)
                        </Label>
                        <Input
                          {...register(`content.theme_examples.${index}.palace`, {
                            required: '궁 영문명을 입력해주세요',
                          })}
                          placeholder="예: career"
                        />
                        {errors.content?.theme_examples?.[index]?.palace && (
                          <p className="text-xs text-destructive">
                            {errors.content.theme_examples[index]?.palace?.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`content.theme_examples.${index}.palaceKorean`}>
                          궁 (한글)
                        </Label>
                        <Input
                          {...register(`content.theme_examples.${index}.palaceKorean`, {
                            required: '궁 한글명을 입력해주세요',
                          })}
                          placeholder="예: 관록궁"
                        />
                        {errors.content?.theme_examples?.[index]?.palaceKorean && (
                          <p className="text-xs text-destructive">
                            {errors.content.theme_examples[index]?.palaceKorean?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`content.theme_examples.${index}.theme`}>
                        테마 설명
                      </Label>
                      <Textarea
                        {...register(`content.theme_examples.${index}.theme`, {
                          required: '테마 설명을 입력해주세요',
                          maxLength: { value: 300, message: '300자 이내로 입력해주세요' },
                        })}
                        placeholder="이 궁에 대한 테마 설명"
                        rows={2}
                      />
                      {errors.content?.theme_examples?.[index]?.theme && (
                        <p className="text-xs text-destructive">
                          {errors.content.theme_examples[index]?.theme?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeTheme(index)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
