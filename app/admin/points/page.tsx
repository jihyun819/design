'use client'

import { useEffect, useMemo } from 'react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { DataTable, Column } from '@/components/admin/DataTable'
import { LoadingState } from '@/components/admin/LoadingState'
import { ErrorState } from '@/components/admin/ErrorState'
import { StatsCard } from '@/components/admin/StatsCard'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui-base/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui-base/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui-base/tabs'
import {
  RefreshCw,
  Coins,
  Users,
  TrendingUp,
  TrendingDown,
  Plus,
  Minus,
  Filter,
} from 'lucide-react'
import type { AdminPointUser, AdminPointTransaction } from '@/types/admin'

// Hooks
import { usePointUsers, usePointTransactions, usePointGrant } from '@/hooks/admin/points'

// =============================================================================
// Constants
// =============================================================================

const transactionTypeLabels: Record<string, string> = {
  blog_review: '블로그 리뷰',
  internal_review: '내부 리뷰',
  referral: '친구 초대',
  admin_grant: '관리자 지급',
  gifti_exchange: '기프티콘 교환',
  adjustment: '조정',
}

// =============================================================================
// Component
// =============================================================================

export default function AdminPointsPage() {
  // Hooks
  const { users, stats, isLoading, error, fetchUsers } = usePointUsers()

  const {
    transactions,
    isLoading: isTransactionsLoading,
    filterType,
    setFilterType,
    page,
    setPage,
    totalPages,
    fetchTransactions,
  } = usePointTransactions()

  const {
    isDialogOpen,
    setIsDialogOpen,
    selectedUser,
    grantAmount,
    setGrantAmount,
    grantReason,
    setGrantReason,
    isDeduction,
    isGranting,
    openGrantDialog,
    handleGrantPoints,
    resetDialog,
  } = usePointGrant({
    onGrantSuccess: async () => {
      await fetchUsers()
      await fetchTransactions(1, filterType)
    },
  })

  // Initial load
  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  // Fetch transactions on filter/page change
  useEffect(() => {
    fetchTransactions(page, filterType)
  }, [page, filterType, fetchTransactions])

  // User table columns
  const userColumns: Column<AdminPointUser>[] = useMemo(
    () => [
      { header: '이름', accessor: 'name', cell: (value) => value || '-' },
      { header: '이메일', accessor: 'email', cell: (value) => value || '-' },
      { header: '전화번호', accessor: 'phone', cell: (value) => value || '-' },
      {
        header: '현재 포인트',
        accessor: 'point_balance',
        cell: (value) => <span className="font-semibold text-violet-600">{value.toLocaleString()}P</span>,
      },
      {
        header: '총 적립',
        accessor: 'total_earned',
        cell: (value) => <span className="text-emerald-600">+{value.toLocaleString()}P</span>,
      },
      {
        header: '총 사용',
        accessor: 'total_used',
        cell: (value) => <span className="text-red-600">-{value.toLocaleString()}P</span>,
      },
      {
        header: '관리',
        accessor: 'id',
        cell: (_, row) => (
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-7 px-2 text-xs text-emerald-600 border-emerald-200 hover:bg-emerald-50"
              onClick={(e) => { e.stopPropagation(); openGrantDialog(row, false) }}
            >
              <Plus className="size-3 mr-1" />지급
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-7 px-2 text-xs text-red-600 border-red-200 hover:bg-red-50"
              onClick={(e) => { e.stopPropagation(); openGrantDialog(row, true) }}
              disabled={row.point_balance <= 0}
            >
              <Minus className="size-3 mr-1" />회수
            </Button>
          </div>
        ),
      },
    ],
    [openGrantDialog]
  )

  // Transaction table columns
  const transactionColumns: Column<AdminPointTransaction>[] = useMemo(
    () => [
      { header: '일시', accessor: 'created_at', cell: (value) => new Date(value).toLocaleString('ko-KR') },
      { header: '사용자', accessor: (row) => row.user_name || row.user_email || row.user_id },
      {
        header: '유형',
        accessor: 'transaction_type',
        cell: (value) => {
          const label = transactionTypeLabels[value] || value
          const colorClass = value === 'admin_grant' ? 'bg-violet-100 text-violet-700'
            : value === 'adjustment' ? 'bg-amber-100 text-amber-700'
            : value === 'gifti_exchange' ? 'bg-red-100 text-red-700'
            : 'bg-slate-100 text-slate-700'
          return <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${colorClass}`}>{label}</span>
        },
      },
      {
        header: '금액',
        accessor: 'amount',
        cell: (value) => (
          <span className={`font-medium ${value > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {value > 0 ? '+' : ''}{value.toLocaleString()}P
          </span>
        ),
      },
      { header: '잔액', accessor: 'balance_after', cell: (value) => `${value.toLocaleString()}P` },
      {
        header: '사유',
        accessor: 'description',
        cell: (value) => <span className="max-w-xs truncate block" title={value}>{value}</span>,
      },
    ],
    []
  )

  if (isLoading) return <LoadingState title="포인트 정보 로딩 중..." />
  if (error) return <ErrorState title="포인트 관리" description="사용자 포인트를 관리합니다" error={error} onRetry={fetchUsers} />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">포인트 관리</h2>
          <p className="text-sm text-slate-600">사용자 포인트를 조회하고 지급/회수합니다</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchUsers}>
          <RefreshCw className="size-4 mr-2" />새로고침
        </Button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-4">
          <StatsCard title="총 발행 포인트" value={`${stats.total_points_issued.toLocaleString()}P`} icon={TrendingUp} variant="success" />
          <StatsCard title="총 사용 포인트" value={`${stats.total_points_used.toLocaleString()}P`} icon={TrendingDown} variant="danger" />
          <StatsCard title="잔여 포인트" value={`${stats.total_points_balance.toLocaleString()}P`} icon={Coins} variant="primary" />
          <StatsCard title="포인트 보유자" value={`${stats.users_with_points}명`} icon={Users} variant="default" />
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="users">
        <TabsList className="grid w-full grid-cols-2 max-w-md mb-6">
          <TabsTrigger value="users">사용자별 포인트</TabsTrigger>
          <TabsTrigger value="transactions">거래 내역</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <DataTable data={users} columns={userColumns} searchable searchPlaceholder="이름, 이메일, 전화번호 검색..." />
        </TabsContent>

        <TabsContent value="transactions">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="size-4 text-slate-500" />
                <Select value={filterType} onValueChange={(v) => { setFilterType(v || 'all'); setPage(1) }}>
                  <SelectTrigger className="w-40"><SelectValue placeholder="전체 유형" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체 유형</SelectItem>
                    <SelectItem value="blog_review">블로그 리뷰</SelectItem>
                    <SelectItem value="internal_review">내부 리뷰</SelectItem>
                    <SelectItem value="admin_grant">관리자 지급</SelectItem>
                    <SelectItem value="gifti_exchange">기프티콘 교환</SelectItem>
                    <SelectItem value="adjustment">조정</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isTransactionsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full size-8 border-2 border-violet-500 border-t-transparent" />
              </div>
            ) : (
              <DataTable data={transactions} columns={transactionColumns} />
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>이전</Button>
                <span className="text-sm text-slate-600">{page} / {totalPages}</span>
                <Button variant="outline" size="sm" onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}>다음</Button>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Grant Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isDeduction ? '포인트 회수' : '포인트 지급'}</DialogTitle>
            <DialogDescription>
              {selectedUser?.name || selectedUser?.email}님에게 {isDeduction ? '포인트를 회수합니다' : '포인트를 지급합니다'}
              {isDeduction && selectedUser && (
                <span className="block mt-1 text-slate-500">현재 잔액: {selectedUser.point_balance.toLocaleString()}P</span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">{isDeduction ? '회수' : '지급'} 금액 (P)</label>
              <Input type="number" placeholder="금액 입력" value={grantAmount} onChange={(e) => setGrantAmount(e.target.value)} min={1} max={isDeduction ? selectedUser?.point_balance : undefined} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">사유 (필수)</label>
              <Input placeholder="사유를 입력하세요" value={grantReason} onChange={(e) => setGrantReason(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { resetDialog(); setIsDialogOpen(false) }}>취소</Button>
            <Button
              onClick={handleGrantPoints}
              disabled={!grantAmount || !grantReason || isGranting}
              className={isDeduction ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}
            >
              {isGranting ? '처리 중...' : isDeduction ? '회수하기' : '지급하기'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
