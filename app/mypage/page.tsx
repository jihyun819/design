'use client'

import { useState, useCallback, useEffect } from 'react'
import { Sparkles, Lock, User, LogOut, FileText, Star, Coins, Gift, MessageSquare, Settings, ChevronRight, AlertCircle, Clock, CheckCircle, Users, Link2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import ReportList from '@/components/mypage/ReportList'
import { WithdrawDialog } from '@/components/mypage/WithdrawDialog'
import { PageHeader } from '@/components/layout/PageHeader'
import { useAuth, usePointBalance, useLogout } from '@/hooks/mypage'
import type { UserProfile, ReportReviewStatus } from '@/types/mypage'
import type { ReportCardWithReview } from '@/types/report'

// ============================================================================
// Component
// ============================================================================

export default function MyPage() {
  const router = useRouter()

  // 1. 인증 확인 + 보고서 조회 (한 번의 API 호출)
  const { isChecking, isAuthenticated, reports } = useAuth({
    redirectUrl: '/?auth=true&redirect=/mypage',
  })

  // 2. 포인트 잔액 조회 (인증 완료 후)
  const { balance: pointBalance } = usePointBalance({
    isAuthenticated,
  })

  // 3. 로그아웃
  const { isLoggingOut, error: logoutError, logout } = useLogout({
    redirectUrl: '/',
  })

  // 4. 프로필 상태
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)

  // 5. 리뷰 현황 (보고서에 매핑)
  const [reviewStats, setReviewStats] = useState<{
    pendingCount: number
    approvedCount: number
    totalPointsEarned: number
  } | null>(null)
  const [reportsWithReview, setReportsWithReview] = useState<ReportCardWithReview[]>([])

  // 프로필 및 리뷰 현황 조회
  useEffect(() => {
    if (!isAuthenticated) return

    // 프로필 조회
    fetch('/api/mypage/profile')
      .then(res => res.json())
      .then(data => {
        if (data.success) setUserProfile(data.profile)
      })
      .catch(console.error)

    // 리뷰 현황 조회 (보고서별 리뷰 상태 매핑용)
    fetch('/api/mypage/reviews')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setReviewStats({
            pendingCount: data.stats.pendingCount,
            approvedCount: data.stats.approvedCount,
            totalPointsEarned: data.stats.totalPointsEarned,
          })

          // 보고서에 리뷰 상태 매핑
          const reviewMap = new Map<string, ReportReviewStatus>()
          data.reportReviewStatuses.forEach((rs: ReportReviewStatus) => {
            reviewMap.set(rs.reportId, rs)
          })

          const enriched: ReportCardWithReview[] = reports.map(report => {
            const rs = reviewMap.get(report.id)
            return {
              ...report,
              reviewStatus: rs ? {
                internal: {
                  hasReview: rs.internalReview.hasReview,
                  rating: rs.internalReview.rating,
                },
                external: {
                  hasReview: rs.externalReview.hasReview,
                  status: rs.externalReview.status,
                  pointsEarned: rs.externalReview.pointsEarned,
                },
              } : undefined,
            }
          })
          setReportsWithReview(enriched)
        }
      })
      .catch(console.error)
  }, [isAuthenticated, reports])

  // ========================================================================
  // 렌더링: 로딩 중
  // ========================================================================

  if (isChecking) {
    return (
      <div className="min-h-screen bg-[#000000] flex justify-center">
        <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] flex items-center justify-center p-4 relative">
          <div className="absolute inset-0 stars-bg opacity-40" />
          <div className="w-full relative z-10">
            <div className="bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-8 text-center">
              <Sparkles className="size-12 text-[#C5A572] animate-pulse mx-auto mb-4" />
              <h2 className="text-xl font-bold text-[#F5EFE6] mb-2 font-serif-heading">
                로딩 중...
              </h2>
              <p className="text-[#9B9BAB]">잠시만 기다려주세요</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ========================================================================
  // 렌더링: 미인증
  // ========================================================================

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#000000] flex justify-center">
        <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] flex items-center justify-center p-4 relative">
          <div className="absolute inset-0 stars-bg opacity-40" />
          <div className="w-full relative z-10">
            <div className="bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-8 text-center">
              <div className="size-16 mx-auto mb-6 rounded-full bg-[#C5A572]/10 border border-[#C5A572]/30 flex items-center justify-center">
                <Lock className="size-8 text-[#C5A572]" />
              </div>
              <h2 className="text-xl font-bold text-[#F5EFE6] mb-2 font-serif-heading">
                로그인이 필요합니다
              </h2>
              <p className="text-[#9B9BAB] mb-6">
                마이페이지는 로그인 후 이용하실 수 있습니다.
              </p>
              <button
                onClick={() => router.push('/?auth=true&redirect=/mypage')}
                className="w-full btn-gold py-3 rounded-xl font-bold"
              >
                로그인하기
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ========================================================================
  // 렌더링: 인증됨 - 메인 컨텐츠
  // ========================================================================

  // 리뷰 있는 보고서 목록 (매핑 완료 후) 또는 원본 보고서
  const displayReports = reportsWithReview.length > 0 ? reportsWithReview : reports

  return (
    <div className="min-h-screen bg-[#000000] flex justify-center">
      {/* 모바일 비율 컨테이너 */}
      <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] relative">
        {/* 배경 효과 */}
        <div className="absolute inset-0 stars-bg opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />

        {/* 헤더 - 로고 + 네비게이션 */}
        <PageHeader />

        {/* 본문 컨텐츠 */}
        <div className="px-4 py-6 relative z-10">
          {/* 페이지 헤더 - 프로필 통합 */}
          <div className="mb-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-gradient-to-br from-[#C5A572] to-[#D4B896] flex items-center justify-center">
                  <User className="size-5 text-[#1A1A2E]" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-[#F5EFE6]">
                    {userProfile?.name || '마이페이지'}
                  </h1>
                  <p className="text-xs text-[#9B9BAB]">
                    {userProfile?.email || userProfile?.providerName || ''}
                  </p>
                </div>
              </div>
              <button
                onClick={logout}
                disabled={isLoggingOut}
                className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-[#1A1A2E] border border-[#C5A572]/30 text-[#9B9BAB] hover:text-[#F5EFE6] hover:border-[#C5A572]/50 transition-all duration-300 text-sm"
              >
                <LogOut className="size-4" />
                {isLoggingOut ? '...' : '로그아웃'}
              </button>
            </div>

            {/* 로그아웃 에러 메시지 */}
            {logoutError && (
              <div className="mt-3 flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                <AlertCircle className="size-4 text-red-400 shrink-0" />
                <span className="text-sm text-red-400">{logoutError}</span>
              </div>
            )}
          </div>

          {/* ================================================================ */}
          {/* 1. 포인트 & 기프티콘 섹션 (상단 고정) */}
          {/* ================================================================ */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Link
              href="/mypage/points"
              className="block bg-gradient-to-br from-[#1A1A2E] to-[#252540] rounded-xl border border-[#C5A572]/30 p-4 hover:border-[#C5A572]/50 transition-all duration-300 group"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="size-8 rounded-full bg-[#C5A572]/10 flex items-center justify-center">
                  <Coins className="size-4 text-[#C5A572]" />
                </div>
                <span className="text-sm text-[#9B9BAB] group-hover:text-[#F5EFE6] transition-colors">
                  포인트
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-[#F5EFE6]">
                  {pointBalance.toLocaleString()}
                </span>
                <span className="text-sm text-[#9B9BAB]">P</span>
              </div>
            </Link>

            <Link
              href="/giftshop"
              className="block bg-gradient-to-br from-[#1A1A2E] to-[#252540] rounded-xl border border-[#C5A572]/30 p-4 hover:border-[#C5A572]/50 transition-all duration-300 group"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="size-8 rounded-full bg-[#C5A572]/10 flex items-center justify-center">
                  <Gift className="size-4 text-[#C5A572]" />
                </div>
                <span className="text-sm text-[#9B9BAB] group-hover:text-[#F5EFE6] transition-colors">
                  기프티콘
                </span>
              </div>
              <div className="text-sm text-[#C5A572] font-medium">
                교환하기 →
              </div>
            </Link>
          </div>

          {/* ================================================================ */}
          {/* 2. 보고서 섹션 (Primary - 리뷰 CTA 포함) */}
          {/* ================================================================ */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="size-5 text-[#C5A572]" />
              <h2 className="text-lg font-semibold text-[#F5EFE6]">내 보고서</h2>
              <span className="text-sm text-[#9B9BAB]">({reports.length})</span>
            </div>
            <ReportList reports={displayReports} showReviewStatus={true} />
          </div>

          {/* ================================================================ */}
          {/* 3. 리뷰 현황 요약 (Secondary) */}
          {/* ================================================================ */}
          {reviewStats && (reviewStats.pendingCount > 0 || reviewStats.approvedCount > 0 || reviewStats.totalPointsEarned > 0) && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="size-4 text-[#C5A572]" />
                  <h2 className="text-sm font-medium text-[#F5EFE6]">리뷰 현황</h2>
                </div>
                <Link href="/mypage/reviews" className="text-xs text-[#C5A572] hover:text-[#D4B896]">
                  전체보기 →
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-[#1A1A2E] rounded-lg border border-[#C5A572]/20 p-3 text-center">
                  <Clock className="size-4 text-yellow-500 mx-auto mb-1" />
                  <p className="text-lg font-bold text-[#F5EFE6]">{reviewStats.pendingCount}</p>
                  <p className="text-xs text-[#9B9BAB]">심사중</p>
                </div>
                <div className="bg-[#1A1A2E] rounded-lg border border-[#C5A572]/20 p-3 text-center">
                  <CheckCircle className="size-4 text-green-500 mx-auto mb-1" />
                  <p className="text-lg font-bold text-[#F5EFE6]">{reviewStats.approvedCount}</p>
                  <p className="text-xs text-[#9B9BAB]">승인</p>
                </div>
                <div className="bg-[#1A1A2E] rounded-lg border border-[#C5A572]/20 p-3 text-center">
                  <Coins className="size-4 text-[#C5A572] mx-auto mb-1" />
                  <p className="text-lg font-bold text-[#F5EFE6]">{reviewStats.totalPointsEarned.toLocaleString()}</p>
                  <p className="text-xs text-[#9B9BAB]">적립 P</p>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* 4. 메뉴 섹션 (Utility - 설정 + 기프티콘 내역) */}
          {/* ================================================================ */}
          <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 mb-6 overflow-hidden">
            <Link
              href="/mypage/giftcons"
              className="flex items-center justify-between p-4 hover:bg-[#252540] transition-colors border-b border-[#2D2D44]"
            >
              <div className="flex items-center gap-3">
                <div className="size-8 rounded-full bg-[#C5A572]/10 flex items-center justify-center">
                  <Gift className="size-4 text-[#C5A572]" />
                </div>
                <span className="text-sm text-[#F5EFE6]">기프티콘 내역</span>
              </div>
              <ChevronRight className="size-4 text-[#9B9BAB]" />
            </Link>
            <Link
              href="/mypage/settings"
              className="flex items-center justify-between p-4 hover:bg-[#252540] transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="size-8 rounded-full bg-[#C5A572]/10 flex items-center justify-center">
                  <Settings className="size-4 text-[#C5A572]" />
                </div>
                <span className="text-sm text-[#F5EFE6]">내 설정</span>
              </div>
              <ChevronRight className="size-4 text-[#9B9BAB]" />
            </Link>
          </div>

          {/* ================================================================ */}
          {/* 5. 친구 초대 (Collapsed Promo) */}
          {/* ================================================================ */}
          <Link
            href="/mypage/referral"
            className="block bg-gradient-to-r from-[#1A1A2E] to-[#252540] rounded-xl border border-[#C5A572]/30 p-4 mb-6 hover:border-[#C5A572]/50 transition-all group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-[#C5A572]/20 flex items-center justify-center">
                  <Users className="size-5 text-[#C5A572]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#F5EFE6]">친구 초대하고 3,000P 받기</p>
                  <p className="text-xs text-[#9B9BAB]">친구도 3,000원 할인!</p>
                </div>
              </div>
              <ChevronRight className="size-5 text-[#C5A572] group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* ================================================================ */}
          {/* 6. 탈퇴 링크 */}
          {/* ================================================================ */}
          <div className="pt-4 border-t border-[#2D2D44] text-center">
            <WithdrawDialog userName={userProfile?.name} />
          </div>

          {/* 하단 장식 */}
          <div className="mt-6 flex items-center justify-center gap-2">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
            <Star className="size-3 text-[#C5A572]/30" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
          </div>
        </div>
      </div>
    </div>
  )
}
