'use client'

import { useState, useEffect, useMemo } from 'react'
import { Eye, Pencil, RefreshCw, FileText, Clock, Loader2, CheckCircle, XCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui-base/badge'
import { Button } from '@/components/ui-base/button'
import { DataTable, Column } from '@/components/admin/DataTable'
import { LoadingState } from '@/components/admin/LoadingState'
import { ErrorState } from '@/components/admin/ErrorState'
import { StatsCard } from '@/components/admin/StatsCard'
import { getReports } from '@/lib/services/reportService'
import { AdminReportView } from '@/types/admin'

export default function AdminReportsPage() {
  const router = useRouter()
  const [reports, setReports] = useState<AdminReportView[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const result = await getReports()

      if (result.success && result.data) {
        setReports(result.data.reports)
      } else {
        throw new Error(result.error || 'Failed to fetch reports')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load reports'
      setError(errorMessage)
      console.error('Error fetching reports:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const statusLabels: Record<AdminReportView['status'], { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    pending: { label: '대기', variant: 'secondary' },
    processing: { label: '처리 중', variant: 'default' },
    completed: { label: '완료', variant: 'default' },
    failed: { label: '실패', variant: 'destructive' },
  }

  const columns: Column<AdminReportView>[] = [
    { header: '주문번호', accessor: 'order_id' },
    { header: '사용자', accessor: 'user_name' },
    {
      header: '상태',
      accessor: 'status',
      cell: (value) => {
        const status = value as AdminReportView['status']
        return <Badge variant={statusLabels[status].variant}>{statusLabels[status].label}</Badge>
      },
    },
    {
      header: '생성일',
      accessor: 'created_at',
      cell: (value) => new Date(value).toLocaleDateString('ko-KR'),
    },
    {
      header: '완료일',
      accessor: 'completed_at',
      cell: (value) => (value ? new Date(value).toLocaleDateString('ko-KR') : '-'),
    },
    {
      header: '재열람 기한',
      accessor: 'can_reaccess_until',
      cell: (value) => (value ? new Date(value).toLocaleDateString('ko-KR') : '-'),
    },
    {
      header: '에러',
      accessor: 'error_message',
      cell: (value) => (
        <div className="max-w-xs truncate text-slate-600" title={value || ''}>
          {value || '-'}
        </div>
      ),
    },
    {
      header: '액션',
      accessor: 'id',
      cell: (value, row) => {
        const reportId = value as string
        const status = row?.status as AdminReportView['status']
        const isCompleted = status === 'completed'

        return (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(`/report/${reportId}`, '_blank')}
              disabled={!isCompleted}
              title={isCompleted ? '사용자 뷰어로 보기' : '완료된 보고서만 볼 수 있습니다'}
            >
              <Eye className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/admin/reports/${reportId}/edit`)}
              disabled={!isCompleted}
              title={isCompleted ? '섹션 편집' : '완료된 보고서만 편집할 수 있습니다'}
            >
              <Pencil className="size-4" />
            </Button>
          </div>
        )
      },
    },
  ]

  // useMemo로 stats 계산 최적화
  const stats = useMemo(() => ({
    total: reports.length,
    pending: reports.filter((r) => r.status === 'pending').length,
    processing: reports.filter((r) => r.status === 'processing').length,
    completed: reports.filter((r) => r.status === 'completed').length,
    failed: reports.filter((r) => r.status === 'failed').length,
  }), [reports])

  if (isLoading) {
    return <LoadingState title="보고서 로딩 중..." />
  }

  if (error) {
    return (
      <ErrorState
        title="보고서 조회"
        description="전체 보고서 생성 현황을 확인합니다"
        error={error}
        onRetry={fetchReports}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">보고서 조회</h2>
          <p className="text-sm text-slate-600">전체 보고서 생성 현황을 확인합니다</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchReports}>
          <RefreshCw className="size-4 mr-2" />
          새로고침
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        <StatsCard
          title="전체"
          value={`${stats.total}개`}
          icon={FileText}
          variant="default"
        />
        <StatsCard
          title="대기"
          value={`${stats.pending}개`}
          icon={Clock}
          variant="warning"
        />
        <StatsCard
          title="처리 중"
          value={`${stats.processing}개`}
          icon={Loader2}
          variant="primary"
        />
        <StatsCard
          title="완료"
          value={`${stats.completed}개`}
          icon={CheckCircle}
          variant="success"
        />
        <StatsCard
          title="실패"
          value={`${stats.failed}개`}
          icon={XCircle}
          variant="danger"
        />
      </div>

      <DataTable data={reports} columns={columns} searchable searchPlaceholder="보고서 검색..." />
    </div>
  )
}
