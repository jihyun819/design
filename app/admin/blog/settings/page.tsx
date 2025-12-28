'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui-base/button'
import { BlogAutomationSettings, BlogCategory } from '@/types/blog'
import { adminApi } from '@/lib/api-client'
import { AutomationForm } from '@/components/admin/blog/settings'

const DEFAULT_SETTINGS: BlogAutomationSettings = {
  auto_publish_enabled: false,
  min_seo_score_for_auto_publish: 70,
  notify_on_new_ai_post: true,
  default_category_id: null,
}

export default function BlogSettingsPage() {
  const [settings, setSettings] = useState<BlogAutomationSettings>(DEFAULT_SETTINGS)
  const [categories, setCategories] = useState<BlogCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)

        // 설정 조회
        const settingsRes = await adminApi.get('/api/admin/blog/settings')
        if (settingsRes.ok) {
          const data = await settingsRes.json()
          setSettings({ ...DEFAULT_SETTINGS, ...data })
        }

        // 카테고리 조회
        const categoriesRes = await adminApi.get('/api/blog/categories')
        if (categoriesRes.ok) {
          const data = await categoriesRes.json()
          setCategories(data.categories || [])
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleSave = async (newSettings: BlogAutomationSettings) => {
    try {
      setIsSaving(true)

      const response = await adminApi.put('/api/admin/blog/settings', newSettings)

      if (!response.ok) {
        throw new Error('Failed to save settings')
      }

      const data = await response.json()
      setSettings(data)
      alert('설정이 저장되었습니다.')
    } catch (error) {
      console.error('Save settings error:', error)
      alert('설정 저장에 실패했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-500">로딩 중...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">블로그 자동화 설정</h2>
          <p className="text-slate-600">AI 콘텐츠 자동 생성 및 발행 설정을 관리합니다</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/blog">
            <Button variant="outline">← 목록으로</Button>
          </Link>
          <Link href="/admin/blog/dashboard">
            <Button variant="outline">📊 대시보드</Button>
          </Link>
        </div>
      </div>

      {/* 현재 모드 표시 */}
      <div
        className={`p-4 rounded-lg border ${
          settings.auto_publish_enabled
            ? 'bg-green-50 border-green-200'
            : 'bg-amber-50 border-amber-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">
            {settings.auto_publish_enabled ? '🚀' : '✋'}
          </span>
          <div>
            <p className="font-medium">
              {settings.auto_publish_enabled ? '자동 발행 모드' : '수동 승인 모드'}
            </p>
            <p className="text-sm text-slate-600">
              {settings.auto_publish_enabled
                ? `SEO ${settings.min_seo_score_for_auto_publish}점 이상인 AI 글은 자동으로 발행됩니다.`
                : 'AI가 생성한 글은 관리자가 직접 승인해야 발행됩니다.'}
            </p>
          </div>
        </div>
      </div>

      {/* 설정 폼 */}
      <AutomationForm
        settings={settings}
        categories={categories}
        onSave={handleSave}
        isLoading={isSaving}
      />
    </div>
  )
}
