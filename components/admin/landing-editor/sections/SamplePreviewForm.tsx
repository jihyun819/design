/**
 * Sample Preview Section Form Component
 *
 * 샘플 미리보기 섹션 편집 폼
 * - 제목 및 섹션 리스트
 */

'use client'

import { useFormContext } from 'react-hook-form'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'

import { LandingContentFormData } from '@/types/admin/landing-editor'

export function SamplePreviewForm() {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<LandingContentFormData>()

  // Watch sections array
  const sections = watch('sample_preview.sections') || []

  const handleAdd = () => {
    setValue('sample_preview.sections', [...sections, ''])
  }

  const handleRemove = (index: number) => {
    setValue('sample_preview.sections', sections.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-4">
      {/* 제목 */}
      <div className="space-y-2">
        <Label htmlFor="sample-title">섹션 제목</Label>
        <Input
          id="sample-title"
          {...register('sample_preview.title', {
            maxLength: { value: 100, message: '제목은 100자 이내로 입력해주세요' },
          })}
          placeholder="예: 보고서 미리보기"
        />
        {errors.sample_preview?.title && (
          <p className="text-xs text-destructive">{errors.sample_preview.title.message}</p>
        )}
      </div>

      {/* 섹션 리스트 */}
      <div className="space-y-2">
        <Label>포함된 섹션</Label>
        <p className="text-xs text-muted-foreground mb-2">
          보고서에 포함된 주요 섹션을 나열하세요
        </p>

        {sections.length === 0 ? (
          <Button type="button" variant="outline" size="sm" onClick={handleAdd} className="w-full">
            <Plus className="size-4 mr-1" />
            섹션 추가
          </Button>
        ) : (
          <div className="space-y-2">
            {sections.map((_, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  {...register(`sample_preview.sections.${index}` as const, {
                    required: '섹션 이름을 입력해주세요',
                  })}
                  placeholder="예: 사주 팔자 분석"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemove(index)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={handleAdd} className="w-full">
              <Plus className="size-4 mr-1" />
              섹션 추가
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
