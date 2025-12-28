'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { Textarea } from '@/components/ui-base/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui-base/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import { Switch } from '@/components/ui-base/switch'
import { Badge } from '@/components/ui-base/badge'
import { adminApi } from '@/lib/api-client'

// DB 스키마 기반 타입
type NotificationType = 'sms' | 'kakao'

interface NotificationTemplate {
  id: string
  template_type: string | null
  template_name: string
  template_content: string
  is_active: boolean | null
  created_at: string | null
  updated_at: string | null
}

interface NotificationTemplateFormData {
  template_type: NotificationType
  template_name: string
  template_content: string
  is_active: boolean
}

export default function AdminNotificationsPage() {
  const [templates, setTemplates] = useState<NotificationTemplate[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<NotificationTemplate | null>(null)

  const [formData, setFormData] = useState<NotificationTemplateFormData>({
    template_type: 'sms',
    template_name: '',
    template_content: '',
    is_active: true,
  })

  // 템플릿 목록 로드
  useEffect(() => {
    fetchTemplates()
  }, [])

  const fetchTemplates = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await adminApi.get('/api/admin/notifications')
      if (!response.ok) {
        throw new Error('Failed to fetch templates')
      }

      const data = await response.json()
      setTemplates(data)
    } catch (err) {
      console.error('Error fetching templates:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch templates')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (editingTemplate) {
        // 수정
        const response = await adminApi.put(`/api/admin/notifications/${editingTemplate.id}`, formData)

        if (!response.ok) {
          throw new Error('Failed to update template')
        }

        const updatedTemplate = await response.json()
        setTemplates(templates.map((t) => (t.id === updatedTemplate.id ? updatedTemplate : t)))
      } else {
        // 생성
        const response = await adminApi.post('/api/admin/notifications', formData)

        if (!response.ok) {
          throw new Error('Failed to create template')
        }

        const newTemplate = await response.json()
        setTemplates([newTemplate, ...templates])
      }

      resetForm()
    } catch (err) {
      console.error('Error saving template:', err)
      alert(err instanceof Error ? err.message : 'Failed to save template')
    }
  }

  const resetForm = () => {
    setFormData({
      template_type: 'sms',
      template_name: '',
      template_content: '',
      is_active: true,
    })
    setIsFormOpen(false)
    setEditingTemplate(null)
  }

  const handleEdit = (template: NotificationTemplate) => {
    setEditingTemplate(template)
    setFormData({
      template_type: (template.template_type as NotificationType) || 'sms',
      template_name: template.template_name,
      template_content: template.template_content,
      is_active: template.is_active !== false,
    })
    setIsFormOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('템플릿을 삭제하시겠습니까?')) {
      return
    }

    try {
      const response = await adminApi.delete(`/api/admin/notifications/${id}`)

      if (!response.ok) {
        throw new Error('Failed to delete template')
      }

      setTemplates(templates.filter((t) => t.id !== id))
    } catch (err) {
      console.error('Error deleting template:', err)
      alert(err instanceof Error ? err.message : 'Failed to delete template')
    }
  }

  const typeLabels: Record<NotificationType, string> = {
    sms: 'SMS',
    kakao: '카카오톡',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">알림 템플릿 관리</h2>
          <p className="text-sm text-slate-600">SMS 및 카카오톡 알림 템플릿을 관리합니다</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>새 템플릿 추가</Button>
      </div>

      {isFormOpen && (
        <Card>
          <CardHeader>
            <CardTitle>{editingTemplate ? '템플릿 수정' : '새 템플릿 추가'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="template_type">타입 *</Label>
                  <Select
                    value={formData.template_type}
                    onValueChange={(value) =>
                      setFormData({ ...formData, template_type: value as NotificationType })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="kakao">카카오톡</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="template_name">템플릿 이름 *</Label>
                  <Input
                    id="template_name"
                    value={formData.template_name}
                    onChange={(e) => setFormData({ ...formData, template_name: e.target.value })}
                    placeholder="예: 보고서 완료 SMS"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="template_content">내용 *</Label>
                <Textarea
                  id="template_content"
                  value={formData.template_content}
                  onChange={(e) => setFormData({ ...formData, template_content: e.target.value })}
                  placeholder="예: {name}님, 사주 보고서가 완성되었습니다!"
                  rows={5}
                  required
                />
                <p className="text-xs text-slate-500">
                  변수 사용 가능: {'{'}name{'}'}, {'{'}url{'}'}, {'{'}phone{'}'}
                </p>
              </div>

              <div className="flex items-center justify-between rounded-md border p-4">
                <Label htmlFor="is_active">활성화</Label>
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={resetForm}>
                  취소
                </Button>
                <Button type="submit">{editingTemplate ? '수정' : '추가'}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {templates.length === 0 ? (
          <Card className="border-slate-200 bg-white">
            <CardContent className="p-8 text-center">
              <div className="rounded-full bg-slate-100 p-4 mb-4 mx-auto w-fit">
                <svg className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <p className="text-slate-700 font-medium">등록된 템플릿이 없습니다.</p>
              <p className="text-sm text-slate-500 mt-1">새 템플릿을 추가하여 알림 발송을 시작하세요.</p>
            </CardContent>
          </Card>
        ) : (
          templates.map((template) => (
            <Card key={template.id} className="border-slate-200 bg-white">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-slate-900">{template.template_name}</h3>
                      <Badge variant="outline">
                        {typeLabels[(template.template_type as NotificationType) || 'sms']}
                      </Badge>
                      <Badge variant={template.is_active ? 'default' : 'secondary'}>
                        {template.is_active ? '활성' : '비활성'}
                      </Badge>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <p className="text-sm text-slate-700 whitespace-pre-wrap">{template.template_content}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(template)}>
                      수정
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(template.id)}>
                      삭제
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
