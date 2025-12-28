'use client'

import { useMemo, useCallback } from 'react'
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
import { Textarea } from '@/components/ui-base/textarea'
import {
  RefreshCw,
  ShieldAlert,
  ShieldX,
  Plus,
  Trash2,
  Eye,
  Ban,
  CheckCircle,
  AlertTriangle,
  Phone,
  User,
} from 'lucide-react'

// Hooks
import {
  useBlockedUsers,
  useSuspiciousActivities,
  useBlockForm,
  useSecurityDialogs,
  BlockedUser,
  SuspiciousActivity,
  BlockType,
} from '@/hooks/admin/security'

// ============================================================================
// Constants
// ============================================================================

const blockTypeLabels: Record<string, string> = {
  permanent: '영구 차단',
  temporary: '임시 차단',
  suspicious: '의심 (자동)',
}

const activityTypeLabels: Record<string, string> = {
  rapid_point_accumulation: '빠른 포인트 적립',
  rapid_exchanges: '빠른 기프티콘 교환',
  unusual_pattern: '비정상 패턴',
  multiple_reviews_same_ip: '동일 IP 다수 리뷰',
  fake_referrals: '가짜 친구 초대',
}

const severityLabels: Record<string, string> = {
  low: '낮음',
  medium: '보통',
  high: '높음',
  critical: '심각',
}

const statusLabels: Record<string, string> = {
  pending: '검토 대기',
  reviewed: '검토 완료',
  confirmed: '부정 확인',
  resolved: '조치 완료',
}

// ============================================================================
// Main Component
// ============================================================================

export default function AdminSecurityPage() {
  // Hooks
  const blockedUsers = useBlockedUsers()
  const suspiciousActivities = useSuspiciousActivities()
  const dialogs = useSecurityDialogs()

  const blockForm = useBlockForm({
    onSubmit: async (data) => {
      const success = await blockedUsers.addBlock({
        phone_number: data.phone,
        block_type: data.type,
        block_reason: data.reason,
        notes: data.notes || null,
      })
      if (success) {
        dialogs.closeBlockDialog()
      }
      return success
    },
  })

  // Handlers
  const handleRefresh = useCallback(() => {
    blockedUsers.refetch()
    suspiciousActivities.refetch()
  }, [blockedUsers, suspiciousActivities])

  const handleUpdateStatus = useCallback(async (status: string, action?: string) => {
    if (!dialogs.selectedActivity) return
    const success = await suspiciousActivities.updateStatus(
      dialogs.selectedActivity.id,
      status,
      action
    )
    if (success) {
      dialogs.closeDetailDialog()
    }
  }, [dialogs, suspiciousActivities])

  // Columns
  const blockedColumns: Column<BlockedUser>[] = useMemo(() => [
    {
      header: '대상',
      accessor: (row) => row.phone_number || row.user?.email || row.user_id || '-',
      cell: (_, row) => (
        <div className="flex items-center gap-2">
          {row.phone_number ? (
            <>
              <Phone className="size-4 text-slate-400" />
              <span>{row.phone_number}</span>
            </>
          ) : (
            <>
              <User className="size-4 text-slate-400" />
              <span>{row.user?.email || row.user_id}</span>
            </>
          )}
        </div>
      ),
    },
    {
      header: '유형',
      accessor: 'block_type',
      cell: (value) => {
        const colorClass =
          value === 'permanent'
            ? 'bg-red-100 text-red-700'
            : value === 'temporary'
              ? 'bg-amber-100 text-amber-700'
              : 'bg-slate-100 text-slate-700'
        return (
          <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${colorClass}`}>
            {blockTypeLabels[value] || value}
          </span>
        )
      },
    },
    {
      header: '사유',
      accessor: 'block_reason',
      cell: (value) => (
        <span className="max-w-xs truncate block" title={value}>
          {value}
        </span>
      ),
    },
    {
      header: '차단일',
      accessor: 'created_at',
      cell: (value) => new Date(value).toLocaleDateString('ko-KR'),
    },
    {
      header: '관리',
      accessor: 'id',
      cell: (_, row) => (
        <Button
          variant="outline"
          size="sm"
          className="h-7 px-2 text-xs text-red-600 border-red-200 hover:bg-red-50"
          onClick={() => blockedUsers.removeBlock(row.id)}
        >
          <Trash2 className="size-3 mr-1" />
          해제
        </Button>
      ),
    },
  ], [blockedUsers])

  const suspiciousColumns: Column<SuspiciousActivity>[] = useMemo(() => [
    {
      header: '일시',
      accessor: 'created_at',
      cell: (value) => new Date(value).toLocaleString('ko-KR'),
    },
    {
      header: '사용자',
      accessor: (row) => row.user?.email || row.user_id,
    },
    {
      header: '유형',
      accessor: 'activity_type',
      cell: (value) => activityTypeLabels[value] || value,
    },
    {
      header: '심각도',
      accessor: 'severity',
      cell: (value) => {
        const colorClass =
          value === 'critical'
            ? 'bg-red-100 text-red-700'
            : value === 'high'
              ? 'bg-orange-100 text-orange-700'
              : value === 'medium'
                ? 'bg-amber-100 text-amber-700'
                : 'bg-slate-100 text-slate-700'
        return (
          <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${colorClass}`}>
            {severityLabels[value] || value}
          </span>
        )
      },
    },
    {
      header: '상태',
      accessor: 'status',
      cell: (value) => {
        const colorClass =
          value === 'pending'
            ? 'bg-yellow-100 text-yellow-700'
            : value === 'confirmed'
              ? 'bg-red-100 text-red-700'
              : value === 'resolved'
                ? 'bg-green-100 text-green-700'
                : 'bg-slate-100 text-slate-700'
        return (
          <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${colorClass}`}>
            {statusLabels[value] || value}
          </span>
        )
      },
    },
    {
      header: '관리',
      accessor: 'id',
      cell: (_, row) => (
        <Button
          variant="outline"
          size="sm"
          className="h-7 px-2 text-xs"
          onClick={() => dialogs.openDetailDialog(row)}
        >
          <Eye className="size-3 mr-1" />
          상세
        </Button>
      ),
    },
  ], [dialogs])

  // Loading state
  if (blockedUsers.isLoading && suspiciousActivities.isLoading) {
    return <LoadingState title="보안 정보 로딩 중..." />
  }

  // Error state
  if (blockedUsers.error && suspiciousActivities.error) {
    return (
      <ErrorState
        title="보안 관리"
        description="차단 목록과 의심 활동을 관리합니다"
        error={blockedUsers.error || suspiciousActivities.error || ''}
        onRetry={handleRefresh}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">보안 관리</h2>
          <p className="text-sm text-slate-600">
            차단 목록과 의심 활동을 관리합니다
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh}>
          <RefreshCw className="size-4 mr-2" />
          새로고침
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatsCard
          title="차단된 대상"
          value={blockedUsers.stats?.total.toString() || '0'}
          icon={ShieldX}
          variant="danger"
        />
        <StatsCard
          title="영구 차단"
          value={blockedUsers.stats?.permanent.toString() || '0'}
          icon={Ban}
          variant="danger"
        />
        <StatsCard
          title="의심 활동 (대기)"
          value={suspiciousActivities.stats?.pending.toString() || '0'}
          icon={ShieldAlert}
          variant="warning"
        />
        <StatsCard
          title="심각한 의심"
          value={suspiciousActivities.stats?.critical.toString() || '0'}
          icon={AlertTriangle}
          variant="danger"
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="blocked">
        <TabsList className="grid w-full grid-cols-2 max-w-md mb-6">
          <TabsTrigger value="blocked">차단 목록</TabsTrigger>
          <TabsTrigger value="suspicious">의심 활동</TabsTrigger>
        </TabsList>

        {/* Blocked Users Tab */}
        <TabsContent value="blocked">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Select
                value={blockedUsers.filter}
                onValueChange={(value) => blockedUsers.setFilter(value || 'all')}
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="전체 유형" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 유형</SelectItem>
                  <SelectItem value="permanent">영구 차단</SelectItem>
                  <SelectItem value="temporary">임시 차단</SelectItem>
                  <SelectItem value="suspicious">의심 (자동)</SelectItem>
                </SelectContent>
              </Select>

              <Button
                onClick={dialogs.openBlockDialog}
                className="bg-red-600 hover:bg-red-700"
              >
                <Plus className="size-4 mr-2" />
                차단 추가
              </Button>
            </div>

            <DataTable
              data={blockedUsers.blockedUsers}
              columns={blockedColumns}
              searchable
              searchPlaceholder="전화번호, 이메일 검색..."
            />

            {blockedUsers.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => blockedUsers.setPage(Math.max(1, blockedUsers.page - 1))}
                  disabled={blockedUsers.page === 1}
                >
                  이전
                </Button>
                <span className="text-sm text-slate-600">
                  {blockedUsers.page} / {blockedUsers.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => blockedUsers.setPage(Math.min(blockedUsers.totalPages, blockedUsers.page + 1))}
                  disabled={blockedUsers.page === blockedUsers.totalPages}
                >
                  다음
                </Button>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Suspicious Activities Tab */}
        <TabsContent value="suspicious">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Select
                value={suspiciousActivities.statusFilter}
                onValueChange={(value) => suspiciousActivities.setStatusFilter(value || 'all')}
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="전체 상태" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 상태</SelectItem>
                  <SelectItem value="pending">검토 대기</SelectItem>
                  <SelectItem value="reviewed">검토 완료</SelectItem>
                  <SelectItem value="confirmed">부정 확인</SelectItem>
                  <SelectItem value="resolved">조치 완료</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={suspiciousActivities.severityFilter}
                onValueChange={(value) => suspiciousActivities.setSeverityFilter(value || 'all')}
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="전체 심각도" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 심각도</SelectItem>
                  <SelectItem value="critical">심각</SelectItem>
                  <SelectItem value="high">높음</SelectItem>
                  <SelectItem value="medium">보통</SelectItem>
                  <SelectItem value="low">낮음</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DataTable
              data={suspiciousActivities.activities}
              columns={suspiciousColumns}
            />

            {suspiciousActivities.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => suspiciousActivities.setPage(Math.max(1, suspiciousActivities.page - 1))}
                  disabled={suspiciousActivities.page === 1}
                >
                  이전
                </Button>
                <span className="text-sm text-slate-600">
                  {suspiciousActivities.page} / {suspiciousActivities.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => suspiciousActivities.setPage(Math.min(suspiciousActivities.totalPages, suspiciousActivities.page + 1))}
                  disabled={suspiciousActivities.page === suspiciousActivities.totalPages}
                >
                  다음
                </Button>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Block Dialog */}
      <Dialog open={dialogs.isBlockDialogOpen} onOpenChange={(open) => {
        if (!open) {
          blockForm.reset()
          dialogs.closeBlockDialog()
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>전화번호 차단</DialogTitle>
            <DialogDescription>
              차단할 전화번호와 사유를 입력하세요
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">전화번호</label>
              <Input
                placeholder="01012345678"
                value={blockForm.form.phone}
                onChange={(e) => blockForm.setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">차단 유형</label>
              <Select
                value={blockForm.form.type}
                onValueChange={(v) => blockForm.setType(v as BlockType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="permanent">영구 차단</SelectItem>
                  <SelectItem value="temporary">임시 차단</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">차단 사유 (필수)</label>
              <Input
                placeholder="차단 사유를 입력하세요"
                value={blockForm.form.reason}
                onChange={(e) => blockForm.setReason(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">메모</label>
              <Textarea
                placeholder="추가 메모 (선택)"
                value={blockForm.form.notes}
                onChange={(e) => blockForm.setNotes(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                blockForm.reset()
                dialogs.closeBlockDialog()
              }}
            >
              취소
            </Button>
            <Button
              onClick={blockForm.submit}
              disabled={!blockForm.isValid || blockForm.isSubmitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {blockForm.isSubmitting ? '처리 중...' : '차단하기'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={dialogs.isDetailDialogOpen} onOpenChange={(open) => {
        if (!open) dialogs.closeDetailDialog()
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>의심 활동 상세</DialogTitle>
          </DialogHeader>

          {dialogs.selectedActivity && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-500">사용자:</span>
                  <p className="font-medium">
                    {dialogs.selectedActivity.user?.email || dialogs.selectedActivity.user_id}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">유형:</span>
                  <p className="font-medium">
                    {activityTypeLabels[dialogs.selectedActivity.activity_type]}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">심각도:</span>
                  <p className="font-medium">
                    {severityLabels[dialogs.selectedActivity.severity]}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">일시:</span>
                  <p className="font-medium">
                    {new Date(dialogs.selectedActivity.created_at).toLocaleString('ko-KR')}
                  </p>
                </div>
              </div>

              <div>
                <span className="text-sm text-slate-500">설명:</span>
                <p className="mt-1 text-sm">{dialogs.selectedActivity.description}</p>
              </div>

              {dialogs.selectedActivity.metadata && (
                <div>
                  <span className="text-sm text-slate-500">상세 정보:</span>
                  <pre className="mt-1 p-2 bg-slate-100 rounded text-xs overflow-x-auto">
                    {JSON.stringify(dialogs.selectedActivity.metadata, null, 2)}
                  </pre>
                </div>
              )}

              <div className="flex gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUpdateStatus('reviewed', '정상 사용자로 확인')}
                  disabled={dialogs.selectedActivity.status !== 'pending'}
                >
                  <CheckCircle className="size-4 mr-1" />
                  정상 처리
                </Button>
                <Button
                  size="sm"
                  className="bg-red-600 hover:bg-red-700"
                  onClick={() => handleUpdateStatus('confirmed', '부정 행위 확인 - 차단 필요')}
                  disabled={dialogs.selectedActivity.status !== 'pending'}
                >
                  <Ban className="size-4 mr-1" />
                  부정 확인
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}