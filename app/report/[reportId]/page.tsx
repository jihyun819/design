'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { Sparkles, AlertCircle, ArrowLeft, FileText, ChevronDown, Star, PenLine, Home } from 'lucide-react'
import { useParams, useRouter } from 'next/navigation'
import ReportHeader from '@/components/report/ReportHeader'
import ReportSection from '@/components/report/ReportSection'
import ShareButton from '@/components/report/ShareButton'
import TopicRecommendations from '@/components/report/TopicRecommendations'
import LifestyleAdviceSection from '@/components/report/LifestyleAdviceSection'
import ProductRecommendSection from '@/components/report/ProductRecommendSection'
import InteractiveQuestionSection from '@/components/report/InteractiveQuestionSection'
import { ReportDetail, LifestyleCuration, ShopRecommendation, InteractiveQuestion } from '@/types/report'
import { canAccessReport } from '@/lib/report/status'
// 사주 컴포넌트 및 유틸리티
import { SajuGrid, DaeunTimeline, convertSaju, convertDaeunList, calculateAge } from '@/components/saju'

export default function ReportPage() {
  const params = useParams()
  const reportIdParam = params?.reportId
  const reportId = Array.isArray(reportIdParam) ? reportIdParam[0] : reportIdParam
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<ReportDetail | null>(null)

  // 사주 데이터 변환 (L1 결과 → 프론트엔드 타입)
  const sajuDisplayData = useMemo(() => {
    if (!report?.saju_data?.saju) return null
    return convertSaju(report.saju_data.saju)
  }, [report?.saju_data?.saju])

  // 대운 데이터 변환 (현재 나이 기준 하이라이트)
  const daeunDisplayData = useMemo(() => {
    if (!report?.saju_data?.daeun || !report.customer_info?.birth_date) return null
    const currentAge = calculateAge(report.customer_info.birth_date)
    return convertDaeunList(report.saju_data.daeun, currentAge)
  }, [report?.saju_data?.daeun, report?.customer_info?.birth_date])

  // sections 배열 안전하게 처리
  const sections = report?.sections ?? []
  const hasSections = sections.length > 0

  useEffect(() => {
    if (!reportId) {
      setError('Invalid report ID.')
      setIsLoading(false)
      return
    }

    const fetchReport = async () => {
      try {
        const response = await fetch(`/api/reports/${reportId}`)

        if (response.status === 401) {
          router.push('/?auth=true&redirect=/report/' + reportId)
          return
        }

        if (response.status === 403) {
          setError('이 보고서에 접근할 권한이 없습니다.')
          setIsLoading(false)
          return
        }

        if (response.status === 404) {
          setError('보고서를 찾을 수 없습니다.')
          setIsLoading(false)
          return
        }

        if (!response.ok) {
          throw new Error('Failed to fetch report')
        }

        const data = await response.json()

        if (data.success && data.report) {
          const fetchedReport = data.report

          // 접근 권한 체크
          if (!canAccessReport(fetchedReport.status, fetchedReport.reopen_until)) {
            setError('보고서 열람 기간이 만료되었습니다.')
            setIsLoading(false)
            return
          }

          setReport(fetchedReport)
        } else {
          throw new Error(data.error || 'Failed to fetch report')
        }
      } catch (err) {
        console.error('Failed to fetch report:', err)
        setError('보고서를 불러오는데 실패했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchReport()
  }, [reportId, router])

  // 로딩 중
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A]">
        <div className="absolute inset-0 stars-bg opacity-40" />
        <div className="w-full max-w-md relative z-10">
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A572]/20 via-[#D4B896]/30 to-[#C5A572]/20 blur-xl rounded-3xl" />
            <div className="relative bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-8 text-center">
              <Sparkles className="size-12 text-[#C5A572] animate-pulse mx-auto mb-4" />
              <h2 className="text-xl font-bold text-[#F5EFE6] mb-2 font-serif-heading">
                보고서 로딩 중...
              </h2>
              <p className="text-[#9B9BAB]">운명의 책을 펼치고 있습니다</p>

              {/* 로딩 바 */}
              <div className="mt-6 h-1 bg-[#2D2D44] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#C5A572] to-[#D4B896] animate-pulse" style={{ width: '60%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 에러 상태 또는 보고서 없음
  if (error || !report) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A]">
        <div className="absolute inset-0 stars-bg opacity-40" />
        <div className="w-full max-w-md relative z-10">
          <div className="bg-[#1A1A2E] rounded-2xl border border-red-500/30 p-8 text-center">
            <div className="size-16 mx-auto mb-6 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
              <AlertCircle className="size-8 text-red-400" />
            </div>
            <h2 className="text-xl font-bold text-[#F5EFE6] mb-2 font-serif-heading">
              오류
            </h2>
            <p className="text-[#9B9BAB] mb-6">{error || '보고서를 찾을 수 없습니다.'}</p>
            <div className="flex gap-3">
              <button onClick={() => router.push('/mypage')} className="flex-1 btn-gold py-3 rounded-xl font-medium">
                마이페이지로
              </button>
              <button onClick={() => router.push('/')} className="flex-1 btn-navy py-3 rounded-xl font-medium">
                홈으로
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#000000] flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] relative">
        {/* 배경 효과 */}
        <div className="absolute inset-0 stars-bg opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />

        <div className="px-4 py-8 relative z-10">
            {/* 뒤로 가기 버튼 */}
            <div className="mb-6">
              <button
                onClick={() => router.push('/mypage')}
                className="flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#1A1A2E]/80 border border-[#C5A572]/20 text-[#9B9BAB] hover:text-[#F5EFE6] hover:border-[#C5A572]/40 transition-all duration-300 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F1A]"
              >
                <ArrowLeft className="size-4" />
                마이페이지로 돌아가기
              </button>
            </div>

            {/* 보고서 헤더 */}
            <div className="relative mb-6">
              <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A572]/10 via-[#D4B896]/20 to-[#C5A572]/10 blur-xl rounded-3xl" />
              <div className="relative">
                <ReportHeader report={report} />
              </div>
            </div>

            {/* 사주팔자 시각화 */}
            {sajuDisplayData && (
              <div className="card-mystic mb-6 overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-[#1A1A2E] via-[#2D2D44] to-[#1A1A2E]">
                  <div className="flex items-center gap-2">
                    <span className="text-[#C5A572]">☯</span>
                    <h3 className="text-sm font-medium text-[#D4B896] tracking-wide uppercase">사주팔자</h3>
                  </div>
                </div>
                <div className="divider-gold" />
                <div className="p-6 flex justify-center">
                  <SajuGrid pillars={sajuDisplayData} />
                </div>
              </div>
            )}

            {/* 대운 타임라인 */}
            {daeunDisplayData && daeunDisplayData.length > 0 && (
              <div className="card-mystic mb-6 overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-[#1A1A2E] via-[#2D2D44] to-[#1A1A2E]">
                  <div className="flex items-center gap-2">
                    <span className="text-[#C5A572]">⟳</span>
                    <h3 className="text-sm font-medium text-[#D4B896] tracking-wide uppercase">대운 흐름</h3>
                    {report.saju_data?.daeun_direction && (
                      <span className="text-xs text-[#9B9BAB]">({report.saju_data.daeun_direction})</span>
                    )}
                  </div>
                </div>
                <div className="divider-gold" />
                <div className="py-4">
                  <DaeunTimeline daeunList={daeunDisplayData} />
                </div>
              </div>
            )}

            {/* 주제 추천 (yearly 전용) */}
            {report.topic_recommendations && report.topic_recommendations.length > 0 && (
              <TopicRecommendations recommendations={report.topic_recommendations} />
            )}

            {/* 액션 버튼 */}
            <div className="flex gap-3 mb-6">
              <ShareButton reportId={report.id} title={report.category?.name} />
            </div>

            {/* 구분선 */}
            <div className="divider-gold my-6" />

            {/* 목차 */}
            <div className="card-mystic mb-6">
              <details className="group">
                <summary className="px-6 py-4 flex items-center justify-between cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden">
                  <div className="flex items-center gap-2">
                    <FileText className="size-4 text-[#C5A572]" />
                    <span className="font-medium text-[#F5EFE6]">목차</span>
                    <span className="text-xs text-[#9B9BAB]">{sections.length}개 섹션</span>
                  </div>
                  <ChevronDown className="size-4 text-[#9B9BAB] transition-transform group-open:rotate-180" />
                </summary>
                <div className="divider-gold mx-6" />
                <nav className="px-3 py-3">
                  {sections.map((section, index) => (
                    <a
                      key={section.id}
                      href={`#section-${section.id}`}
                      className="flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-lg text-sm text-[#F5EFE6] hover:bg-[#2D2D44]/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F1A]"
                    >
                      <span className="w-7 text-xs tabular-nums text-[#9B9BAB]">{String(index + 1).padStart(2, '0')}</span>
                      <span className="flex-1">{section.title}</span>
                    </a>
                  ))}
                </nav>
              </details>
            </div>

            {/* 보고서 섹션들 */}
            <div className="space-y-6">
              {hasSections ? (
                sections.map((section, index) => (
                  <React.Fragment key={section.id}>
                    <div
                      id={`section-${section.id}`}
                      className="relative scroll-mt-24 animate-float-up"
                      style={{ animationDelay: `${index * 0.06}s` }}
                    >
                      <ReportSection section={section} index={index} />
                    </div>

                    {/* 2번째 섹션 뒤에 팩트체크 질문 삽입 */}
                    {index === 1 && report.interactive_questions && report.interactive_questions.length > 0 && (
                      <div className="animate-float-up" style={{ animationDelay: `${(index + 1) * 0.06}s` }}>
                        <InteractiveQuestionSection
                          questions={(report.interactive_questions as InteractiveQuestion[]).slice(0, 3)}
                          reportId={report.id}
                          sectionIndex={0}
                        />
                      </div>
                    )}

                    {/* 마지막 전 섹션 뒤에 추가 질문 (3개 이상일 경우) */}
                    {index === sections.length - 2 &&
                      report.interactive_questions &&
                      report.interactive_questions.length > 3 && (
                        <div className="animate-float-up" style={{ animationDelay: `${(index + 1) * 0.06}s` }}>
                          <InteractiveQuestionSection
                            questions={(report.interactive_questions as InteractiveQuestion[]).slice(3)}
                            reportId={report.id}
                            sectionIndex={1}
                          />
                        </div>
                      )}
                  </React.Fragment>
                ))
              ) : (
                <div className="card-mystic p-8 text-center">
                  <p className="text-[#9B9BAB]">섹션이 아직 생성되지 않았습니다.</p>
                </div>
              )}
            </div>

            {/* L3 콘텐츠: 라이프스타일 큐레이션 */}
            {report.lifestyle_curations && report.lifestyle_curations.length > 0 && (
              <div className="mt-6 animate-float-up" style={{ animationDelay: `${sections.length * 0.06 + 0.1}s` }}>
                <LifestyleAdviceSection curations={report.lifestyle_curations as LifestyleCuration[]} />
              </div>
            )}

            {/* L3 콘텐츠: 상품 추천 */}
            {report.shop_recommendations && report.shop_recommendations.length > 0 && (
              <div className="mt-6 animate-float-up" style={{ animationDelay: `${sections.length * 0.06 + 0.2}s` }}>
                <ProductRecommendSection
                  recommendations={report.shop_recommendations as ShopRecommendation[]}
                  reportId={report.id}
                />
              </div>
            )}

            {/* 하단 액션 */}
            <div className="mt-10 space-y-4">
              {/* CTA 카드 */}
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A572]/20 via-[#D4B896]/30 to-[#C5A572]/20 blur-xl rounded-3xl" />
                <div className="relative bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-6 text-center">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <Star className="size-5 text-[#C5A572] fill-[#C5A572]" />
                    <span className="text-sm text-[#D4B896]">보고서가 도움이 되셨나요?</span>
                    <Star className="size-5 text-[#C5A572] fill-[#C5A572]" />
                  </div>
                  <p className="text-[#9B9BAB] text-sm mb-4">
                    소중한 후기를 남겨주시면 서비스 개선에 큰 도움이 됩니다
                  </p>
                  <button
                    onClick={() => router.push('/reviews?reportId=' + report.id)}
                    className="btn-gold py-3 px-8 rounded-xl font-bold flex items-center justify-center gap-2 mx-auto"
                  >
                    <PenLine className="size-5" />
                    리뷰 작성하기
                  </button>
                </div>
              </div>

              {/* 네비게이션 버튼 */}
              <div className="flex gap-3">
                <button
                  onClick={() => router.push('/mypage')}
                  className="flex-1 btn-navy py-3 rounded-xl font-medium flex items-center justify-center gap-2"
                >
                  <FileText className="size-4" />
                  보고서 목록
                </button>
                <button
                  onClick={() => router.push('/')}
                  className="flex-1 bg-[#1A1A2E] border border-[#C5A572]/20 text-[#9B9BAB] hover:text-[#F5EFE6] hover:border-[#C5A572]/40 py-3 min-h-[44px] rounded-xl font-medium flex items-center justify-center gap-2 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F1A]"
                >
                  <Home className="size-4" />
                  홈으로
                </button>
              </div>
            </div>

            {/* 하단 장식 */}
            <div className="mt-12 flex items-center justify-center gap-2">
              <div className="w-16 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/40" />
              <Star className="size-4 text-[#C5A572]/40 fill-[#C5A572]/40" />
              <div className="w-16 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/40" />
            </div>
        </div>
      </div>
    </div>
  )
}
