'use client'

/**
 * 기프티콘 교환 내역 페이지 (럭키베리 다크 테마)
 *
 * /giftshop/history
 */

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui-base/button'
import { Skeleton } from '@/components/ui-base/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui-base/select'
import { ArrowLeft, Gift, RefreshCw, History, Filter, Star } from 'lucide-react'
import { toast } from 'sonner'
import { ExchangeStatusTracker } from '@/components/giftshop'
import type { ExchangeHistoryItem, ExchangeStatus } from '@/types/giftshop'
import { EXCHANGE_STATUS_LABELS } from '@/types/giftshop'

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export default function GiftshopHistoryPage() {
  const [history, setHistory] = useState<ExchangeHistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  })
  const [statusFilter, setStatusFilter] = useState<ExchangeStatus | 'all'>('all')
  const [resendingId, setResendingId] = useState<string | null>(null)

  // 내역 조회
  const fetchHistory = useCallback(async (page: number, status: ExchangeStatus | 'all') => {
    try {
      setLoading(true)

      const params = new URLSearchParams({
        page: String(page),
        limit: String(pagination.limit),
      })

      if (status !== 'all') {
        params.set('status', status)
      }

      const res = await fetch(`/api/giftshop/history?${params.toString()}`)
      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.error || '내역 조회 실패')
      }

      setHistory(data.history)
      setPagination(data.pagination)
    } catch (error) {
      console.error('Fetch history error:', error)
      toast.error('내역을 불러오는데 실패했습니다')
    } finally {
      setLoading(false)
    }
  }, [pagination.limit])

  // 초기 로드
  useEffect(() => {
    fetchHistory(1, statusFilter)
  }, [statusFilter, fetchHistory])

  // 상태 필터 변경
  const handleStatusFilterChange = (value: string | null) => {
    if (value) {
      setStatusFilter(value as ExchangeStatus | 'all')
    }
  }

  // 페이지 변경
  const handlePageChange = (newPage: number) => {
    fetchHistory(newPage, statusFilter)
  }

  // 재발송 요청
  const handleResend = async (item: ExchangeHistoryItem) => {
    try {
      setResendingId(item.id)

      const res = await fetch('/api/giftshop/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exchange_id: item.id }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.error || '재발송 실패')
      }

      toast.success('기프티콘이 재발송되었습니다')

      // 목록 새로고침
      fetchHistory(pagination.page, statusFilter)
    } catch (error) {
      console.error('Resend error:', error)
      toast.error(error instanceof Error ? error.message : '재발송에 실패했습니다')
    } finally {
      setResendingId(null)
    }
  }

  // 새로고침
  const handleRefresh = () => {
    fetchHistory(pagination.page, statusFilter)
  }

  return (
    <div className="min-h-screen bg-[#0D0D1A]">
      {/* 모바일 비율 컨테이너 */}
      <div className="flex justify-center">
        <div className="w-full max-w-md bg-[#0F0F1A] relative min-h-screen">
          <PageHeader />
          {/* 배경 효과 */}
          <div className="absolute inset-0 stars-bg opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />

          <main className="px-4 py-6 relative z-10">
            {/* 페이지 타이틀 */}
            <div className="flex items-center gap-3 mb-6">
              <Link href="/giftshop">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-[#9B9BAB] hover:text-[#F5EFE6] hover:bg-[#1A1A2E] size-10"
                >
                  <ArrowLeft className="size-5" />
                </Button>
              </Link>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <History className="size-5 text-[#C5A572]" />
                  <h1 className="text-xl font-bold text-[#F5EFE6] font-serif-heading">
                    교환 내역
                  </h1>
                </div>
                <p className="text-xs text-[#9B9BAB] mt-1">
                  기프티콘 교환 현황을 확인하세요
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleRefresh}
                className="text-[#9B9BAB] hover:text-[#F5EFE6] hover:bg-[#1A1A2E] size-10"
                disabled={loading}
              >
                <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>

            {/* 필터 */}
            <div className="mb-6 bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-[#9B9BAB]">
                  <Filter className="size-4" />
                  <span className="text-xs">상태</span>
                </div>
                <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
                  <SelectTrigger className="w-[120px] bg-[#0D0D1A] border-[#C5A572]/20 text-[#F5EFE6] text-xs h-8">
                    <SelectValue placeholder="전체" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1A1A2E] border-[#C5A572]/20">
                    <SelectItem value="all" className="text-[#F5EFE6]">전체</SelectItem>
                    {(Object.keys(EXCHANGE_STATUS_LABELS) as ExchangeStatus[]).map((key) => (
                      <SelectItem key={key} value={key} className="text-[#F5EFE6]">
                        {EXCHANGE_STATUS_LABELS[key]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="ml-auto text-xs text-[#9B9BAB]">
                  총 <span className="text-[#C5A572]">{pagination.total.toLocaleString()}</span>건
                </span>
              </div>
            </div>

            {/* 내역 목록 */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-28 w-full bg-[#1A1A2E] rounded-xl" />
                ))}
              </div>
            ) : history.length === 0 ? (
              <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-8 text-center">
                <Gift className="size-12 mx-auto mb-4 text-[#9B9BAB]" />
                <h3 className="text-base font-medium text-[#F5EFE6] mb-2">교환 내역이 없습니다</h3>
                <p className="text-sm text-[#9B9BAB] mb-6">아직 교환한 기프티콘이 없습니다.</p>
                <Link href="/giftshop">
                  <Button className="bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#0D0D1A] hover:opacity-90">
                    기프티콘 둘러보기
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((item) => (
                  <ExchangeStatusTracker
                    key={item.id}
                    item={item}
                    onResend={item.status === 'failed' ? handleResend : undefined}
                    isResending={resendingId === item.id}
                  />
                ))}
              </div>
            )}

            {/* 페이지네이션 */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1 || loading}
                  className="border-[#C5A572]/20 text-[#9B9BAB] hover:text-[#F5EFE6] hover:bg-[#1A1A2E]"
                >
                  이전
                </Button>
                <div className="flex items-center gap-1 px-2">
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    let pageNum: number
                    if (pagination.totalPages <= 5) {
                      pageNum = i + 1
                    } else if (pagination.page <= 3) {
                      pageNum = i + 1
                    } else if (pagination.page >= pagination.totalPages - 2) {
                      pageNum = pagination.totalPages - 4 + i
                    } else {
                      pageNum = pagination.page - 2 + i
                    }

                    return (
                      <Button
                        key={pageNum}
                        variant={pagination.page === pageNum ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => handlePageChange(pageNum)}
                        disabled={loading}
                        className={
                          pagination.page === pageNum
                            ? 'bg-[#C5A572] text-[#0D0D1A] hover:bg-[#D4B896]'
                            : 'text-[#9B9BAB] hover:text-[#F5EFE6] hover:bg-[#1A1A2E]'
                        }
                      >
                        {pageNum}
                      </Button>
                    )
                  })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages || loading}
                  className="border-[#C5A572]/20 text-[#9B9BAB] hover:text-[#F5EFE6] hover:bg-[#1A1A2E]"
                >
                  다음
                </Button>
              </div>
            )}

            {/* 하단 장식 */}
            <div className="mt-8 flex items-center justify-center gap-2">
              <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
              <Star className="size-3 text-[#C5A572]/30" />
              <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
