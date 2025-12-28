/**
 * Pricing Section Form Component
 *
 * Pricing 섹션 편집 폼
 * - 가격 설명 문구
 */

'use client'

import { useFormContext } from 'react-hook-form'
import { Textarea } from '@/components/ui-base/textarea'
import { Label } from '@/components/ui-base/label'
import { LandingContentFormData } from '@/types/admin/landing-editor'

export function PricingSectionForm() {
  const {
    register,
    formState: { errors },
  } = useFormContext<LandingContentFormData>()

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        가격 정책 및 할인 혜택에 대한 설명을 작성하세요
      </p>

      <div className="space-y-2">
        <Label htmlFor="pricing-description">가격 설명</Label>
        <Textarea
          id="pricing-description"
          {...register('pricing_description', {
            maxLength: { value: 500, message: '설명은 500자 이내로 입력해주세요' },
          })}
          placeholder="예: 특별 할인가로 만나보세요! 오늘만 50% 할인"
          rows={5}
        />
        {errors.pricing_description && (
          <p className="text-xs text-destructive">{errors.pricing_description.message}</p>
        )}
      </div>
    </div>
  )
}
