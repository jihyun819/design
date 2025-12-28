'use client'

import { useEffect, useState, Suspense } from 'react'
import { Sparkles, ArrowLeft, PenLine, FileText, AlertCircle, Star } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui-base/tabs'
import ReviewForm from '@/components/review/ReviewForm'
import ExternalReviewForm from '@/components/review/ExternalReviewForm'
import ReviewList from '@/components/review/ReviewList'
import { ReviewWithUser } from '@/types/review'
import { PageHeader } from '@/components/layout/PageHeader'

function ReviewsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const reportId = searchParams.get('reportId')
  const tabParam = searchParams.get('tab')

  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'internal' | 'external' | 'list'>('internal')
  const [reviewRefreshKey, setReviewRefreshKey] = useState(0)

  // Review list state
  const [reviews, setReviews] = useState<ReviewWithUser[]>([])
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [reviewsError, setReviewsError] = useState<string | null>(null)

  // Initial page load - URL 쿼리 파라미터로 탭 설정
  useEffect(() => {
    // tab 파라미터가 있으면 해당 탭으로 설정
    if (tabParam === 'external') {
      setActiveTab('external')
    } else if (tabParam === 'list') {
      setActiveTab('list')
    } else if (tabParam === 'internal' && reportId) {
      setActiveTab('internal')
    } else if (!reportId) {
      // reportId 없고 tab 파라미터 없으면 목록 탭으로
      setActiveTab('list')
    }
    setIsLoading(false)
  }, [reportId, tabParam])

  // Fetch reviews when component mounts or reviewRefreshKey changes
  useEffect(() => {
    const fetchReviews = async () => {
      setReviewsLoading(true)
      setReviewsError(null)

      try {
        const response = await fetch('/api/reviews?limit=100')

        if (!response.ok) {
          throw new Error('Failed to fetch reviews')
        }

        const data = await response.json()

        if (data.success && data.reviews) {
          setReviews(data.reviews)
        } else {
          throw new Error(data.error || 'Unknown error')
        }
      } catch (error) {
        console.error('Error fetching reviews:', error)
        setReviewsError(error instanceof Error ? error.message : 'Failed to load reviews')
        setReviews([])
      } finally {
        setReviewsLoading(false)
      }
    }

    fetchReviews()
  }, [reviewRefreshKey])

  // 로딩 중
  if (isLoading) {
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
          {/* 페이지 헤더 */}
          <div className="mb-6">
            <button
              onClick={() => router.push('/mypage')}
              className="flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-lg bg-[#1A1A2E]/80 border border-[#C5A572]/20 text-[#9B9BAB] hover:text-[#F5EFE6] hover:border-[#C5A572]/40 transition-all duration-300 text-sm mb-4"
            >
              <ArrowLeft className="size-4" />
              마이페이지로 돌아가기
            </button>

            <div className="flex items-center gap-3 mb-2">
              <div className="size-10 rounded-full bg-gradient-to-br from-[#C5A572] to-[#D4B896] flex items-center justify-center">
                <PenLine className="size-5 text-[#1A1A2E]" />
              </div>
              <h1 className="text-xl font-bold text-[#F5EFE6] font-serif-heading">
                리뷰
              </h1>
            </div>
            <p className="text-[#9B9BAB] text-sm ml-[52px]">
              리뷰를 작성하거나 다른 고객들의 리뷰를 확인하세요
            </p>

            {/* 구분선 */}
            <div className="mt-4 divider-gold" />
          </div>

          {/* 탭 */}
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'internal' | 'external' | 'list')}>
            <TabsList className="flex w-full bg-transparent p-0 gap-0 border-b border-[#C5A572]/20">
              <TabsTrigger
                value="internal"
                className="flex-1 py-3 text-sm font-medium text-[#9B9BAB] border-b-2 border-transparent rounded-none data-[state=active]:text-[#C5A572] data-[state=active]:border-[#C5A572] transition-all"
              >
                리뷰 작성
              </TabsTrigger>
              <TabsTrigger
                value="external"
                className="flex-1 py-3 text-sm font-medium text-[#9B9BAB] border-b-2 border-transparent rounded-none data-[state=active]:text-[#C5A572] data-[state=active]:border-[#C5A572] transition-all"
              >
                블로그 리뷰
              </TabsTrigger>
              <TabsTrigger
                value="list"
                className="flex-1 py-3 text-sm font-medium text-[#9B9BAB] border-b-2 border-transparent rounded-none data-[state=active]:text-[#C5A572] data-[state=active]:border-[#C5A572] transition-all"
              >
                리뷰 목록
              </TabsTrigger>
            </TabsList>

            {/* 내부 리뷰 작성 */}
            <TabsContent value="internal" className="mt-4">
              {reportId ? (
                <ReviewForm
                  reportId={reportId}
                  onSuccess={() => {
                    // 리뷰 목록 새로고침
                    setReviewRefreshKey(prev => prev + 1)
                    // 3초 후 리뷰 목록 탭으로 자동 이동 (선택사항)
                    setTimeout(() => setActiveTab('list'), 3000)
                  }}
                />
              ) : (
                <div className="bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-6 text-center">
                  <div className="size-14 mx-auto mb-4 rounded-full bg-[#C5A572]/10 border border-[#C5A572]/30 flex items-center justify-center">
                    <FileText className="size-7 text-[#C5A572]" />
                  </div>
                  <h3 className="text-lg font-bold text-[#F5EFE6] mb-2 font-serif-heading">보고서를 선택해주세요</h3>
                  <p className="text-[#9B9BAB] text-sm mb-4">
                    리뷰를 작성하려면 먼저 보고서를 선택해야 합니다.
                  </p>
                  <button onClick={() => router.push('/mypage')} className="btn-gold px-5 py-2.5 rounded-xl font-medium text-sm">
                    마이페이지로 이동
                  </button>
                </div>
              )}
            </TabsContent>

            {/* 외부 리뷰 제출 - 보고서 없이도 제출 가능 */}
            <TabsContent value="external" className="mt-4">
              <ExternalReviewForm reportId={reportId || undefined} />
            </TabsContent>

            {/* 리뷰 목록 */}
            <TabsContent value="list" className="mt-4">
              {reviewsLoading ? (
                <div className="bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-6 text-center">
                  <Sparkles className="size-8 text-[#C5A572] animate-pulse mx-auto mb-3" />
                  <p className="text-[#9B9BAB] text-sm">리뷰를 불러오는 중...</p>
                </div>
              ) : reviewsError ? (
                <div className="bg-[#1A1A2E] rounded-2xl border border-red-500/30 p-6 text-center">
                  <div className="size-14 mx-auto mb-4 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                    <AlertCircle className="size-7 text-red-400" />
                  </div>
                  <h3 className="text-lg font-bold text-[#F5EFE6] mb-2">리뷰를 불러올 수 없습니다</h3>
                  <p className="text-[#9B9BAB] text-sm mb-4">{reviewsError}</p>
                  <button
                    onClick={() => setReviewRefreshKey((prev) => prev + 1)}
                    className="bg-[#1A1A2E] border border-[#C5A572]/30 text-[#D4B896] px-5 py-2.5 rounded-xl font-medium text-sm hover:border-[#C5A572]/60 transition-all"
                  >
                    다시 시도
                  </button>
                </div>
              ) : (
                <ReviewList reviews={reviews} />
              )}
            </TabsContent>
          </Tabs>

          {/* 하단 장식 */}
          <div className="mt-8 flex items-center justify-center gap-2">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
            <Star className="size-3 text-[#C5A572]/30" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ReviewsPage() {
  return (
    <Suspense fallback={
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
    }>
      <ReviewsContent />
    </Suspense>
  )
}
