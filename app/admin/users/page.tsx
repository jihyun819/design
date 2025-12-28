'use client'

import { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui-base/button'
import { DataTable, Column } from '@/components/admin/DataTable'
import { LoadingState } from '@/components/admin/LoadingState'
import { ErrorState } from '@/components/admin/ErrorState'
import { StatsCard } from '@/components/admin/StatsCard'
import { getUsers } from '@/lib/services/userService'
import { AdminUserView } from '@/types/admin'
import { RefreshCw, Users, UserCheck, CreditCard, TrendingUp } from 'lucide-react'

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserView[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const result = await getUsers()

      if (result.success && result.data) {
        setUsers(result.data.users)
      } else {
        throw new Error(result.error || 'Failed to fetch users')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load users'
      setError(errorMessage)
      console.error('Error fetching users:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const columns: Column<AdminUserView>[] = [
    { header: '이름', accessor: 'name' },
    { header: '이메일', accessor: 'email' },
    {
      header: '사주 유형',
      accessor: 'saju_type',
      cell: (value) => {
        if (!value) return <span className="text-slate-400">-</span>
        const isJongguk = value === '종격'
        const colorClass = isJongguk
          ? 'bg-purple-100 text-purple-700'
          : value.includes('중화')
            ? 'bg-emerald-100 text-emerald-700'
            : value.includes('신왕') || value.includes('신강')
              ? 'bg-blue-100 text-blue-700'
              : 'bg-amber-100 text-amber-700'
        return (
          <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${colorClass}`}>
            {value}
          </span>
        )
      },
    },
    { header: 'SNS', accessor: 'provider' },
    { header: '총 결제', accessor: 'total_payments' },
    { header: '총 금액', accessor: 'total_amount', cell: (value) => `${value.toLocaleString()}원` },
    { header: '총 보고서', accessor: 'total_reports' },
    {
      header: '가입일',
      accessor: 'created_at',
      cell: (value) => new Date(value).toLocaleDateString('ko-KR'),
    },
  ]

  // useMemo로 stats 계산 최적화
  const stats = useMemo(() => ({
    totalUsers: users.length,
    paidUsers: users.filter((u) => u.total_payments > 0).length,
    totalPayments: users.reduce((sum, u) => sum + u.total_payments, 0),
    totalRevenue: users.reduce((sum, u) => sum + (u.total_amount || 0), 0),
  }), [users])

  if (isLoading) {
    return <LoadingState title="사용자 로딩 중..." />
  }

  if (error) {
    return (
      <ErrorState
        title="사용자 조회"
        description="전체 사용자 목록을 확인합니다"
        error={error}
        onRetry={fetchUsers}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">사용자 조회</h2>
          <p className="text-sm text-slate-600">전체 사용자 목록을 확인합니다</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchUsers}>
          <RefreshCw className="size-4 mr-2" />
          새로고침
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatsCard
          title="전체 사용자"
          value={`${stats.totalUsers}명`}
          icon={Users}
          variant="default"
        />
        <StatsCard
          title="결제 사용자"
          value={`${stats.paidUsers}명`}
          icon={UserCheck}
          variant="success"
        />
        <StatsCard
          title="총 결제"
          value={`${stats.totalPayments}건`}
          icon={CreditCard}
          variant="primary"
        />
        <StatsCard
          title="총 매출"
          value={`${(stats.totalRevenue / 10000).toFixed(0)}만원`}
          icon={TrendingUp}
          variant="primary"
        />
      </div>

      <DataTable data={users} columns={columns} searchable searchPlaceholder="사용자 검색..." />
    </div>
  )
}
