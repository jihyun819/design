/**
 * Features Section Form Component
 *
 * Features 섹션 편집 폼
 * - 문자열 배열 (최대 6개)
 */

'use client'

import { useFormContext } from 'react-hook-form'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'

import { LandingContentFormData } from '@/types/admin/landing-editor'

export function FeaturesSectionForm() {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<LandingContentFormData>()

  // Watch features array
  const features = watch('features') || []

  const handleAdd = () => {
    if (features.length >= 6) return
    setValue('features', [...features, ''])
  }

  const handleRemove = (index: number) => {
    setValue('features', features.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        서비스의 주요 특징을 간단히 나열하세요 (최대 6개)
      </p>

      {features.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed rounded-lg bg-slate-50">
          <p className="text-muted-foreground mb-2">추가된 특징이 없습니다</p>
          <Button type="button" variant="outline" size="sm" onClick={handleAdd}>
            <Plus className="size-4 mr-1" />
            첫 특징 추가
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {features.map((_, index) => (
            <div key={index} className="flex gap-2">
              <div className="flex-1 space-y-1">
                <Label htmlFor={`features.${index}`} className="text-xs">
                  특징 {index + 1}
                </Label>
                <Input
                  {...register(`features.${index}` as const, {
                    required: '특징을 입력해주세요',
                    maxLength: { value: 100, message: '100자 이내로 입력해주세요' },
                  })}
                  placeholder="예: AI 기반 정확한 분석"
                />
                {errors.features?.[index] && (
                  <p className="text-xs text-destructive">
                    {(errors.features[index] as { message?: string })?.message}
                  </p>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => handleRemove(index)}
                className="text-destructive hover:text-destructive mt-6"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {features.length > 0 && features.length < 6 && (
        <Button type="button" variant="outline" size="sm" onClick={handleAdd} className="w-full">
          <Plus className="size-4 mr-1" />
          특징 추가 ({features.length}/6)
        </Button>
      )}
    </div>
  )
}
