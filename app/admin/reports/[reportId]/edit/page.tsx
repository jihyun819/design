'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Eye, RefreshCw, Save, User, CreditCard, FileText, Calendar } from 'lucide-react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui-base/button'
import { Textarea } from '@/components/ui-base/textarea'
import { Input } from '@/components/ui-base/input'
import { Badge } from '@/components/ui-base/badge'
import { LoadingState } from '@/components/admin/LoadingState'
import { ErrorState } from '@/components/admin/ErrorState'

interface ReportSection {
  id: string
  title: string
  content: string
  order: number
  category_id: string | null
}

interface ReportDetail {
  id: string
  user_id: string
  user_name: string
  user_email: string
  payment_id: string
  order_id: string
  amount: number
  product_name: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  view_expiry_date: string | null
  error_message: string | null
  created_at: string
  completed_at: string | null
  sections: ReportSection[]
}

export default function ReportEditPage() {
  const params = useParams()
  const reportIdParam = params?.reportId
  const reportId = Array.isArray(reportIdParam) ? reportIdParam[0] : reportIdParam
  const router = useRouter()

  const [report, setReport] = useState<ReportDetail | null>(null)
  const [editedSections, setEditedSections] = useState<ReportSection[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!reportId) {
      setError('Invalid report ID.')
      setIsLoading(false)
      return
    }

    fetchReport()
  }, [reportId])

  const fetchReport = async () => {
    try {
      if (!reportId) {
        setError('Invalid report ID.')
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setError(null)

      const response = await fetch(`/api/admin/reports/${reportId}`)

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/ctrl-8k3x9z/login')
          return
        }
        throw new Error('Failed to fetch report')
      }

      const data = await response.json()

      if (data.success && data.report) {
        setReport(data.report)
        setEditedSections(data.report.sections)
      } else {
        throw new Error(data.error || 'Failed to fetch report')
      }
    } catch (err) {
      console.error('Error fetching report:', err)
      setError(err instanceof Error ? err.message : 'Failed to load report')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSectionChange = (
    sectionId: string,
    field: 'title' | 'content',
    value: string
  ) => {
    setEditedSections((prev) =>
      prev.map((section) =>
        section.id === sectionId ? { ...section, [field]: value } : section
      )
    )
    setSaveMessage(null)
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      setSaveMessage(null)

      const response = await fetch(`/api/admin/reports/${reportId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sections: editedSections.map((s) => ({
            id: s.id,
            title: s.title,
            content: s.content,
          })),
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to save changes')
      }

      const data = await response.json()

      if (data.success) {
        setSaveMessage('저장되었습니다!')
        // 3초 후 메시지 제거
        setTimeout(() => setSaveMessage(null), 3000)
      } else {
        throw new Error(data.error || 'Failed to save')
      }
    } catch (err) {
      console.error('Save error:', err)
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setIsSaving(false)
    }
  }

  const statusLabels = {
    pending: { label: '대기', variant: 'secondary' as const },
    processing: { label: '처리 중', variant: 'default' as const },
    completed: { label: '완료', variant: 'default' as const },
    failed: { label: '실패', variant: 'destructive' as const },
  }

  if (isLoading) {
    return <LoadingState title="보고서 로딩 중..." />
  }

  if (error && !report) {
    return (
      <ErrorState
        title="보고서 편집"
        description="보고서를 불러오는 중 오류가 발생했습니다"
        error={error}
        onRetry={fetchReport}
      />
    )
  }

  if (!report) {
    return (
      <ErrorState
        title="보고서 편집"
        description="보고서를 찾을 수 없습니다"
        error="Report not found"
        onRetry={() => router.push('/admin/reports')}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/admin/reports')}
          >
            <ArrowLeft className="size-4 mr-2" />
            목록으로
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">보고서 편집</h2>
            <p className="text-sm text-slate-600">
              섹션 내용을 수정하고 저장할 수 있습니다
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => window.open(`/report/${reportId}`, '_blank')}
          >
            <Eye className="size-4 mr-2" />
            미리보기
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <RefreshCw className="size-4 mr-2 animate-spin" />
            ) : (
              <Save className="size-4 mr-2" />
            )}
            저장
          </Button>
        </div>
      </div>

      {/* 저장 성공 메시지 */}
      {saveMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {saveMessage}
        </div>
      )}

      {/* 에러 메시지 */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* 보고서 정보 카드 */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">보고서 정보</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-2">
            <User className="size-4 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">사용자</p>
              <p className="text-sm font-medium">{report.user_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CreditCard className="size-4 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">주문번호</p>
              <p className="text-sm font-medium">{report.order_id || '-'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <FileText className="size-4 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">상품</p>
              <p className="text-sm font-medium">{report.product_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="size-4 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">상태</p>
              <Badge variant={statusLabels[report.status].variant}>
                {statusLabels[report.status].label}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* 섹션 편집 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">
          섹션 ({editedSections.length}개)
        </h3>

        {editedSections.map((section, index) => (
          <div
            key={section.id}
            className="bg-white rounded-lg border border-slate-200 shadow-sm p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center size-6 rounded-full bg-slate-100 text-sm font-medium text-slate-600">
                  {index + 1}
                </span>
                <span className="text-sm text-slate-500">섹션 ID: {section.id}</span>
              </div>
            </div>

            <div className="space-y-4">
              {/* 제목 */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  제목
                </label>
                <Input
                  value={section.title}
                  onChange={(e) =>
                    handleSectionChange(section.id, 'title', e.target.value)
                  }
                  className="font-medium"
                />
              </div>

              {/* 내용 */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  내용 (Markdown 지원)
                </label>
                <Textarea
                  value={section.content}
                  onChange={(e) =>
                    handleSectionChange(section.id, 'content', e.target.value)
                  }
                  rows={15}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-slate-500 mt-1">
                  {section.content.length}자
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 하단 저장 버튼 */}
      <div className="flex justify-end gap-2 sticky bottom-4 bg-white p-4 rounded-lg shadow-lg border border-slate-200">
        <Button
          variant="outline"
          onClick={() => window.open(`/report/${reportId}`, '_blank')}
        >
          <Eye className="size-4 mr-2" />
          미리보기
        </Button>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <RefreshCw className="size-4 mr-2 animate-spin" />
          ) : (
            <Save className="size-4 mr-2" />
          )}
          저장
        </Button>
      </div>
    </div>
  )
}
