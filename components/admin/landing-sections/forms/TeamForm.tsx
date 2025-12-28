/**
 * TeamForm Component
 *
 * Team 섹션 편집 폼 (team_story)
 * - title (제목)
 * - subtitle (부제목)
 * - team_members[] (팀 멤버 배열)
 *
 * @see types/landing-sections.ts TeamContent
 */

'use client'

import { useFormContext, useFieldArray } from 'react-hook-form'
import { Users, Plus, GripVertical, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Textarea } from '@/components/ui-base/textarea'
import { Label } from '@/components/ui-base/label'
import { Card } from '@/components/ui-base/card'

import type { TeamContent } from '@/types/landing-sections'

interface TeamFormData {
  content: TeamContent
}

export function TeamForm() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<TeamFormData>()

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'content.team_members',
  })

  const handleAddMember = () => {
    append({ role: '', title: '', description: '' })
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
          placeholder="예: 팀 소개"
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
          placeholder="팀에 대한 설명을 입력하세요"
          rows={2}
        />
        {errors.content?.subtitle && (
          <p className="text-xs text-destructive">{errors.content.subtitle.message}</p>
        )}
      </div>

      {/* Team Members Array */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="size-4 text-muted-foreground" />
          <Label>팀 멤버</Label>
        </div>
        <p className="text-sm text-muted-foreground">
          팀 멤버 정보를 추가하세요 (역할, 직함, 설명)
        </p>

        {fields.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed rounded-lg bg-slate-50 dark:bg-slate-900">
            <p className="text-muted-foreground mb-2">팀 멤버가 없습니다</p>
            <Button type="button" variant="outline" size="sm" onClick={handleAddMember}>
              <Plus className="size-4 mr-1" />
              첫 멤버 추가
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
                    {/* Role */}
                    <div className="space-y-1">
                      <Label htmlFor={`content.team_members.${index}.role`}>
                        역할 <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        {...register(`content.team_members.${index}.role`, {
                          required: '역할을 입력해주세요',
                          maxLength: { value: 50, message: '50자 이내로 입력해주세요' },
                        })}
                        placeholder="예: 사주 분석가"
                      />
                      {errors.content?.team_members?.[index]?.role && (
                        <p className="text-xs text-destructive">
                          {errors.content.team_members[index]?.role?.message}
                        </p>
                      )}
                    </div>

                    {/* Title */}
                    <div className="space-y-1">
                      <Label htmlFor={`content.team_members.${index}.title`}>
                        직함/이름 <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        {...register(`content.team_members.${index}.title`, {
                          required: '직함/이름을 입력해주세요',
                          maxLength: { value: 100, message: '100자 이내로 입력해주세요' },
                        })}
                        placeholder="예: 15년 경력 명리학 전문가"
                      />
                      {errors.content?.team_members?.[index]?.title && (
                        <p className="text-xs text-destructive">
                          {errors.content.team_members[index]?.title?.message}
                        </p>
                      )}
                    </div>

                    {/* Description */}
                    <div className="space-y-1">
                      <Label htmlFor={`content.team_members.${index}.description`}>
                        설명 <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        {...register(`content.team_members.${index}.description`, {
                          required: '설명을 입력해주세요',
                          maxLength: { value: 500, message: '500자 이내로 입력해주세요' },
                        })}
                        placeholder="팀 멤버에 대한 상세 설명"
                        rows={3}
                      />
                      {errors.content?.team_members?.[index]?.description && (
                        <p className="text-xs text-destructive">
                          {errors.content.team_members[index]?.description?.message}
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
          <Button type="button" variant="outline" onClick={handleAddMember} className="w-full">
            <Plus className="size-4 mr-2" />
            멤버 추가
          </Button>
        )}
      </div>
    </div>
  )
}
