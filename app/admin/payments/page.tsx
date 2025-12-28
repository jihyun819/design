'use client'

import { useState, useEffect, useMemo } from 'react'
import { RefreshCw, Receipt, CheckCircle, TrendingUp } from 'lucide-react'
import { Badge } from '@/components/ui-base/badge'
import { Button } from '@/components/ui-base/button'
import { DataTable, Column } from '@/components/admin/DataTable'
import { LoadingState } from '@/components/admin/LoadingState'
import { ErrorState } from '@/components/admin/ErrorState'
import { StatsCard } from '@/components/admin/StatsCard'
import { getPayments } from '@/lib/services/paymentService'
import { AdminPaymentView } from '@/types/admin'

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPaymentView[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const result = await getPayments()

      if (result.success && result.data) {
        setPayments(result.data.payments)
      } else {
        throw new Error(result.error || 'Failed to fetch payments')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load payments'
      setError(errorMessage)
      console.error('Error fetching payments:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const statusLabels: Record<AdminPaymentView['status'], { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    pending: { label: '대기', variant: 'secondary' },
    completed: { label: '완료', variant: 'default' },
    failed: { label: '실패', variant: 'destructive' },
    cancelled: { label: '취소', variant: 'secondary' },
  }

  const columns: Column<AdminPaymentView>[] = [
    { header: '주문번호', accessor: 'order_id' },
    { header: '사용자', accessor: 'user_name' },
    { header: '이메일', accessor: 'user_email' },
    { header: '상품', accessor: 'product_name' },
    {
      header: '금액',
      accessor: 'amount',
      cell: (value) => `${value.toLocaleString()}원`,
    },
    {
      header: '상태',
      accessor: 'status',
      cell: (value) => {
        const status = value as AdminPaymentView['status']
        return <Badge variant={statusLabels[status].variant}>{statusLabels[status].label}</Badge>
      },
    },
    {
      header: '결제일',
      accessor: 'created_at',
      cell: (value) => new Date(value).toLocaleDateString('ko-KR'),
    },
  ]

  // useMemo로 stats 계산 최적화
  const stats = useMemo(() => ({
    total: payments.length,
    completed: payments.filter((p) => p.status === 'completed').length,
    revenue: payments
      .filter((p) => p.status === 'completed')
      .reduce((sum, p) => sum + p.amount, 0),
  }), [payments])

  if (isLoading) {
    return <LoadingState title="결제 내역 로딩 중..." />
  }

  if (error) {
    return (
      <ErrorState
        title="결제 내역"
        description="전체 결제 내역을 확인합니다"
        error={error}
        onRetry={fetchPayments}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">결제 내역</h2>
          <p className="text-sm text-slate-600">전체 결제 내역을 확인합니다</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchPayments}>
          <RefreshCw className="size-4 mr-2" />
          새로고침
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard
          title="전체 결제"
          value={`${stats.total}건`}
          icon={Receipt}
          variant="default"
        />
        <StatsCard
          title="완료된 결제"
          value={`${stats.completed}건`}
          icon={CheckCircle}
          variant="success"
        />
        <StatsCard
          title="총 매출"
          value={`${stats.revenue.toLocaleString()}원`}
          icon={TrendingUp}
          variant="primary"
        />
      </div>

      <DataTable data={payments} columns={columns} searchable searchPlaceholder="결제 내역 검색..." />
    </div>
  )
}
