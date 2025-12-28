'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui-base/card'
import { Label } from '@/components/ui-base/label'
import { Switch } from '@/components/ui-base/switch'
import { Input } from '@/components/ui-base/input'
import { Button } from '@/components/ui-base/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui-base/select'
import { BlogAutomationSettings, BlogCategory } from '@/types/blog'

interface AutomationFormProps {
  settings: BlogAutomationSettings
  categories: BlogCategory[]
  onSave: (settings: BlogAutomationSettings) => Promise<void>
  isLoading: boolean
}

export function AutomationForm({ settings, categories, onSave, isLoading }: AutomationFormProps) {
  const [formData, setFormData] = useState<BlogAutomationSettings>(settings)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSave(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 자동 발행 설정 */}
      <Card>
        <CardHeader>
          <CardTitle>자동 발행 설정</CardTitle>
          <CardDescription>
            AI가 생성한 글의 자동 발행 여부를 설정합니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 자동 발행 활성화 */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="auto-publish">자동 발행 모드</Label>
              <p className="text-sm text-slate-500">
                {formData.auto_publish_enabled
                  ? 'AI 생성 글이 SEO 점수 기준을 충족하면 바로 발행됩니다.'
                  : 'AI 생성 글은 초안으로 저장되어 관리자 승인이 필요합니다.'}
              </p>
            </div>
            <Switch
              id="auto-publish"
              checked={formData.auto_publish_enabled}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, auto_publish_enabled: checked })
              }
            />
          </div>

          {/* 최소 SEO 점수 */}
          {formData.auto_publish_enabled && (
            <div className="space-y-2">
              <Label htmlFor="min-seo-score">자동 발행 최소 SEO 점수</Label>
              <div className="flex items-center gap-4">
                <Input
                  id="min-seo-score"
                  type="number"
                  min={0}
                  max={100}
                  value={formData.min_seo_score_for_auto_publish}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      min_seo_score_for_auto_publish: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-24"
                />
                <span className="text-sm text-slate-500">
                  이 점수 이상인 글만 자동 발행됩니다
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 기본 설정 */}
      <Card>
        <CardHeader>
          <CardTitle>기본 설정</CardTitle>
          <CardDescription>
            AI 글 생성 시 적용되는 기본 설정입니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 기본 카테고리 */}
          <div className="space-y-2">
            <Label htmlFor="default-category">기본 카테고리</Label>
            <Select
              value={formData.default_category_id || 'none'}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  default_category_id: value === 'none' ? null : value,
                })
              }
            >
              <SelectTrigger className="w-[250px]">
                <SelectValue placeholder="카테고리 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">카테고리 없음</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-slate-500">
              AI가 카테고리를 지정하지 않은 경우 사용됩니다.
            </p>
          </div>

          {/* 알림 설정 */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="notify">새 AI 글 알림</Label>
              <p className="text-sm text-slate-500">
                새로운 AI 글이 생성되면 알림을 받습니다. (준비 중)
              </p>
            </div>
            <Switch
              id="notify"
              checked={formData.notify_on_new_ai_post}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, notify_on_new_ai_post: checked })
              }
              disabled
            />
          </div>
        </CardContent>
      </Card>

      {/* 저장 버튼 */}
      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? '저장 중...' : '설정 저장'}
        </Button>
      </div>
    </form>
  )
}
