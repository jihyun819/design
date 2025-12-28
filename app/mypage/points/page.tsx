/**
 * 포인트 내역 페이지 (럭키베리 다크 테마)
 *
 * /mypage/points
 */

'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui-base/button'
import { Skeleton } from '@/components/ui-base/skeleton'
import { ArrowUpCircle, ArrowDownCircle, Gift, Star, Users, Coins, ArrowLeft, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import type { PointTransaction } from '@/types/point'

export default function PointsPage() {
  const [balance, setBalance] = useState<number>(0)
  const [transactions, setTransactions] = useState<PointTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)

  // 포인트 잔액 및 내역 조회
  const fetchPointData = async (offset: number = 0) => {
    try {
      if (offset === 0) {
        setLoading(true)
      } else {
        setLoadingMore(true)
      }

      // 잔액 조회 (첫 로드만)
      if (offset === 0) {
        const balanceRes = await fetch('/api/points/balance')
        if (balanceRes.ok) {
          const balanceData = await balanceRes.json()
          setBalance(balanceData.balance || 0)
        }
      }

      // 내역 조회
      const historyRes = await fetch(`/api/points/history?limit=20&offset=${offset}`)
      if (historyRes.ok) {
        const historyData = await historyRes.json()
        if (offset === 0) {
          setTransactions(historyData.transactions || [])
        } else {
          setTransactions((prev) => [...prev, ...(historyData.transactions || [])])
        }
        setHasMore((historyData.transactions || []).length === 20)
      } else {
        throw new Error('포인트 내역 조회 실패')
      }
    } catch (error) {
      console.error('Fetch error:', error)
      toast.error('포인트 정보를 불러오는데 실패했습니다')
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  useEffect(() => {
    fetchPointData()
  }, [])

  const handleLoadMore = () => {
    fetchPointData(transactions.length)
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
              <Link href="/mypage">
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
                  <Coins className="size-5 text-[#C5A572]" />
                  <h1 className="text-xl font-bold text-[#F5EFE6] font-serif-heading">
                    포인트 내역
                  </h1>
                </div>
                <p className="text-xs text-[#9B9BAB] mt-1">
                  포인트를 모아 기프티콘으로 교환하세요
                </p>
              </div>
            </div>

            {/* 포인트 잔액 카드 */}
            <div className="mb-6 bg-gradient-to-br from-[#1A1A2E] to-[#252540] rounded-xl border border-[#C5A572]/30 p-4">
              {loading ? (
                <Skeleton className="h-12 w-40 bg-[#C5A572]/10" />
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#9B9BAB] mb-1">보유 포인트</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-[#F5EFE6]">
                        {balance.toLocaleString()}
                      </span>
                      <span className="text-lg text-[#C5A572]">P</span>
                    </div>
                  </div>
                  <Link href="/giftshop">
                    <Button className="bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#0D0D1A] hover:opacity-90">
                      <Gift className="size-4 mr-1" />
                      교환하기
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* 포인트 적립 방법 안내 */}
            <div className="mb-6 bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-medium text-[#F5EFE6]">포인트 적립 방법</h2>
                <Link
                  href="/points/guide"
                  className="flex items-center gap-1 text-xs text-[#C5A572] hover:text-[#D4B896] transition-colors"
                >
                  자세히 보기
                  <ArrowRight className="size-3" />
                </Link>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 size-9 rounded-full bg-[#C5A572]/10 flex items-center justify-center">
                    <Star className="size-4 text-[#C5A572]" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-xs text-[#F5EFE6]">블로그 리뷰</p>
                    <p className="text-[10px] text-[#9B9BAB]">최대 5,000P</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 size-9 rounded-full bg-[#C5A572]/10 flex items-center justify-center">
                    <Coins className="size-4 text-[#C5A572]" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-xs text-[#F5EFE6]">내부 리뷰</p>
                    <p className="text-[10px] text-[#9B9BAB]">500P (추후 오픈)</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 size-9 rounded-full bg-[#C5A572]/10 flex items-center justify-center">
                    <Users className="size-4 text-[#C5A572]" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-xs text-[#F5EFE6]">친구 초대</p>
                    <p className="text-[10px] text-[#9B9BAB]">2,000P (추후 오픈)</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 포인트 내역 */}
            <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-4">
              <h2 className="text-sm font-medium text-[#F5EFE6] mb-4">포인트 내역</h2>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full bg-[#C5A572]/10 rounded-lg" />
                  ))}
                </div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-12">
                  <Coins className="size-12 mx-auto mb-3 text-[#9B9BAB]" />
                  <p className="text-[#F5EFE6] font-medium mb-1">아직 포인트 내역이 없습니다</p>
                  <p className="text-xs text-[#9B9BAB]">블로그 리뷰를 작성하고 포인트를 받아보세요!</p>
                  <Link href="/mypage/reviews">
                    <Button
                      className="mt-4 bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#0D0D1A] hover:opacity-90"
                    >
                      리뷰 작성하기
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {transactions.map((tx) => (
                    <PointTransactionItem key={tx.id} transaction={tx} />
                  ))}
                  {hasMore && (
                    <Button
                      variant="outline"
                      className="w-full mt-4 border-[#C5A572]/20 text-[#9B9BAB] hover:text-[#F5EFE6] hover:bg-[#252540]"
                      onClick={handleLoadMore}
                      disabled={loadingMore}
                    >
                      {loadingMore ? '로딩 중...' : '더 보기'}
                    </Button>
                  )}
                </div>
              )}
            </div>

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

// 포인트 트랜잭션 아이템 (다크 테마)
function PointTransactionItem({ transaction }: { transaction: PointTransaction }) {
  const isPositive = transaction.amount > 0

  const typeLabels: Record<string, string> = {
    blog_review: '블로그 리뷰',
    internal_review: '내부 리뷰',
    referral: '친구 초대',
    admin_grant: '관리자 지급',
    gifti_exchange: '기프티콘 교환',
    adjustment: '조정',
  }

  const typeIcons: Record<string, React.ReactNode> = {
    blog_review: <Star className="size-4" />,
    internal_review: <Coins className="size-4" />,
    referral: <Users className="size-4" />,
    admin_grant: <ArrowUpCircle className="size-4" />,
    gifti_exchange: <Gift className="size-4" />,
    adjustment: <ArrowDownCircle className="size-4" />,
  }

  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-[#0D0D1A]/50 border border-[#C5A572]/10 hover:border-[#C5A572]/30 transition-colors">
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0 size-9 rounded-full bg-[#C5A572]/10 flex items-center justify-center text-[#C5A572]">
          {typeIcons[transaction.transaction_type] || <Coins className="size-4" />}
        </div>
        <div>
          <p className="font-medium text-xs text-[#F5EFE6]">{transaction.description}</p>
          <p className="text-[10px] text-[#9B9BAB]">
            {new Date(transaction.created_at).toLocaleDateString('ko-KR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p
          className={`text-sm font-bold ${
            isPositive ? 'text-[#4ADE80]' : 'text-[#F87171]'
          }`}
        >
          {isPositive ? '+' : ''}
          {transaction.amount.toLocaleString()}P
        </p>
        <p className="text-[10px] text-[#9B9BAB]">잔액: {transaction.balance_after.toLocaleString()}P</p>
      </div>
    </div>
  )
}
