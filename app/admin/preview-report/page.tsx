'use client'

import { Button } from '@/components/ui-base/button'
import { Card } from '@/components/ui-base/card'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { Sparkles, Zap, Clock, AlertCircle, Star, FileText, ChevronDown } from 'lucide-react'

// 사용자 리포트와 100% 동일한 컴포넌트 재사용
import ReportHeader from '@/components/report/ReportHeader'
import ReportSection from '@/components/report/ReportSection'
import { SajuGrid, DaeunTimeline } from '@/components/saju'

// 커스텀 훅
import { usePreviewForm, usePreviewApi } from '@/hooks/admin'

// 상수
import { SIJU_DATA, PRESETS } from '@/constants/preview-report'

/**
 * Admin Report Preview Page
 *
 * 사용자 리포트 페이지와 100% 동일한 렌더링
 * - ReportHeader, ReportSection 등 사용자 페이지 컴포넌트 그대로 재사용
 * - 프론트엔드 변경 시 프리뷰에도 자동 반영됨
 */
export default function AdminPreviewReportPage() {
  // 폼 상태 관리
  const {
    formState,
    setName,
    setGender,
    setBirthYear,
    setBirthMonth,
    setBirthDay,
    setSelectedSiju,
    setIsLunar,
    setUseFullAnalysis,
    loadPreset,
    handleNumericInput,
  } = usePreviewForm()

  // API 상태 관리
  const {
    loading,
    error,
    rawApiResponse,
    report,
    sajuDisplayData,
    daeunDisplayData,
    sections,
    hasSections,
    generateReport,
    clearResponse,
  } = usePreviewApi(formState)

  // 프리셋 로드 시 응답 초기화
  const handlePresetLoad = (index: number) => {
    loadPreset(index)
    clearResponse()
  }

  return (
    <div className="min-h-screen bg-[#0F0F1A] text-[#F5EFE6]">
      <div className="container mx-auto p-6 max-w-7xl">
        {/* 헤더 */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-8 h-8 text-[#C5A572]" />
            <h1 className="text-3xl font-bold font-serif">보고서 프리뷰</h1>
          </div>
          <p className="text-[#9B9BAB]">
            사용자 페이지와 <strong>100% 동일한 컴포넌트</strong>로 렌더링됩니다.
            프론트엔드 변경 시 여기에도 자동 반영됩니다.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 좌측: 입력 폼 */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-6 bg-[#1A1A2E] border-[#C5A572]/30">
              <h2 className="text-xl font-bold mb-4 text-[#D4B896]">사주 정보 입력</h2>

              {/* 빠른 프리셋 */}
              <div className="mb-6">
                <Label className="mb-2 block text-sm font-medium text-[#9B9BAB]">빠른 프리셋</Label>
                <div className="grid grid-cols-2 gap-2">
                  {PRESETS.map((preset, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      size="sm"
                      onClick={() => handlePresetLoad(idx)}
                      className="text-xs border-[#C5A572]/30 hover:bg-[#C5A572]/10 hover:border-[#C5A572]"
                    >
                      {preset.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {/* 이름 */}
                <div>
                  <Label htmlFor="name" className="text-[#9B9BAB]">이름</Label>
                  <Input
                    id="name"
                    value={formState.name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="홍길동"
                    className="bg-[#0F0F1A]/60 border-[#C5A572]/30 text-[#F5EFE6]"
                  />
                </div>

                {/* 성별 */}
                <div>
                  <Label className="text-[#9B9BAB]">성별</Label>
                  <div className="flex gap-4 mt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="gender"
                        checked={formState.gender === 'male'}
                        onChange={() => setGender('male')}
                        className="w-4 h-4 accent-[#C5A572]"
                      />
                      <span className="text-[#F5EFE6]">남성</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="gender"
                        checked={formState.gender === 'female'}
                        onChange={() => setGender('female')}
                        className="w-4 h-4 accent-[#C5A572]"
                      />
                      <span className="text-[#F5EFE6]">여성</span>
                    </label>
                  </div>
                </div>

                {/* 생년월일 */}
                <div>
                  <Label className="text-[#9B9BAB]">생년월일</Label>
                  <div className="flex gap-2 items-center mt-1">
                    <input
                      type="text"
                      value={formState.birthYear}
                      onChange={(e) => handleNumericInput(e.target.value, setBirthYear, 4)}
                      placeholder="1990"
                      className="w-20 h-10 px-3 text-center rounded-md bg-[#0F0F1A]/60 border border-[#C5A572]/30 text-[#F5EFE6] focus:border-[#C5A572] focus:outline-none"
                      maxLength={4}
                    />
                    <span className="text-[#9B9BAB]">년</span>
                    <input
                      type="text"
                      value={formState.birthMonth}
                      onChange={(e) => handleNumericInput(e.target.value, setBirthMonth, 2)}
                      placeholder="05"
                      className="w-14 h-10 px-3 text-center rounded-md bg-[#0F0F1A]/60 border border-[#C5A572]/30 text-[#F5EFE6] focus:border-[#C5A572] focus:outline-none"
                      maxLength={2}
                    />
                    <span className="text-[#9B9BAB]">월</span>
                    <input
                      type="text"
                      value={formState.birthDay}
                      onChange={(e) => handleNumericInput(e.target.value, setBirthDay, 2)}
                      placeholder="15"
                      className="w-14 h-10 px-3 text-center rounded-md bg-[#0F0F1A]/60 border border-[#C5A572]/30 text-[#F5EFE6] focus:border-[#C5A572] focus:outline-none"
                      maxLength={2}
                    />
                    <span className="text-[#9B9BAB]">일</span>
                  </div>
                </div>

                {/* 시진 선택 */}
                <div>
                  <Label htmlFor="siju" className="text-[#9B9BAB]">시진 (출생시간)</Label>
                  <select
                    id="siju"
                    value={formState.selectedSiju ?? ''}
                    onChange={(e) => setSelectedSiju(e.target.value === '' ? null : parseInt(e.target.value, 10))}
                    className="w-full h-10 px-3 mt-1 rounded-md bg-[#0F0F1A]/60 border border-[#C5A572]/30 text-[#F5EFE6] focus:border-[#C5A572] focus:outline-none focus:ring-1 focus:ring-[#C5A572]"
                  >
                    <option value="" className="bg-[#1A1A2E]">시진 선택</option>
                    {SIJU_DATA.map((siju, index) => (
                      <option key={index} value={index} className="bg-[#1A1A2E]">
                        {siju.name} ({siju.range})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 양력/음력 */}
                <div>
                  <Label className="text-[#9B9BAB]">양력/음력</Label>
                  <div className="flex gap-4 mt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="lunar"
                        checked={!formState.isLunar}
                        onChange={() => setIsLunar(false)}
                        className="w-4 h-4 accent-[#C5A572]"
                      />
                      <span className="text-[#F5EFE6]">양력</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="lunar"
                        checked={formState.isLunar}
                        onChange={() => setIsLunar(true)}
                        className="w-4 h-4 accent-[#C5A572]"
                      />
                      <span className="text-[#F5EFE6]">음력</span>
                    </label>
                  </div>
                </div>

                {/* 분석 옵션 */}
                <div className="pt-4 border-t border-[#C5A572]/20">
                  <Label className="text-[#9B9BAB] mb-2 block">분석 옵션</Label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 p-3 rounded-lg bg-[#0F0F1A]/40 cursor-pointer hover:bg-[#0F0F1A]/60 transition">
                      <input
                        type="radio"
                        name="analysisType"
                        checked={!formState.useFullAnalysis}
                        onChange={() => setUseFullAnalysis(false)}
                        className="w-4 h-4 accent-[#C5A572]"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-yellow-400" />
                          <span className="font-medium text-[#F5EFE6]">빠른 분석</span>
                        </div>
                        <p className="text-xs text-[#9B9BAB]">기본 사주/신강약/용신 (약 2-3초)</p>
                      </div>
                    </label>
                    <label className="flex items-center gap-3 p-3 rounded-lg bg-[#0F0F1A]/40 cursor-pointer hover:bg-[#0F0F1A]/60 transition">
                      <input
                        type="radio"
                        name="analysisType"
                        checked={formState.useFullAnalysis}
                        onChange={() => setUseFullAnalysis(true)}
                        className="w-4 h-4 accent-[#C5A572]"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-blue-400" />
                          <span className="font-medium text-[#F5EFE6]">전체 분석 (AI 보고서)</span>
                        </div>
                        <p className="text-xs text-[#9B9BAB]">상세 해석 + 보고서 섹션 생성</p>
                      </div>
                    </label>
                  </div>
                </div>
              </div>

              <Button
                onClick={generateReport}
                disabled={loading}
                className="w-full mt-6 bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#0F0F1A] font-bold hover:opacity-90"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#0F0F1A] border-t-transparent"></div>
                    {formState.useFullAnalysis ? 'AI 분석 중...' : '계산 중...'}
                  </span>
                ) : (
                  '사주 계산하기'
                )}
              </Button>

              {error && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <span className="text-red-400 text-sm">{error}</span>
                </div>
              )}
            </Card>
          </div>

          {/* 우측: 사용자 페이지와 동일한 렌더링 */}
          <div className="lg:col-span-2">
            {!report && !loading && (
              <Card className="p-12 bg-[#1A1A2E] border-[#C5A572]/30 flex flex-col items-center justify-center text-center min-h-[400px]">
                <Sparkles className="w-16 h-16 text-[#C5A572]/40 mb-4" />
                <h3 className="text-xl font-medium text-[#9B9BAB] mb-2">결과 대기 중</h3>
                <p className="text-[#9B9BAB]/60">좌측에서 정보 입력 후 &quot;사주 계산하기&quot; 클릭</p>
              </Card>
            )}

            {loading && (
              <Card className="p-12 bg-[#1A1A2E] border-[#C5A572]/30 flex flex-col items-center justify-center min-h-[400px]">
                <div className="relative">
                  <div className="absolute -inset-4 bg-gradient-to-r from-[#C5A572]/20 via-[#D4B896]/30 to-[#C5A572]/20 blur-xl rounded-full animate-pulse" />
                  <Sparkles className="w-16 h-16 text-[#C5A572] animate-pulse relative" />
                </div>
                <h3 className="text-xl font-medium text-[#D4B896] mt-6 mb-2">
                  {formState.useFullAnalysis ? 'AI 분석 중...' : '사주 계산 중...'}
                </h3>
                <p className="text-[#9B9BAB]">운명의 실마리를 풀고 있습니다</p>
              </Card>
            )}

            {/* 사용자 페이지와 100% 동일한 렌더링 */}
            {report && (
              <div className="w-full max-w-md mx-auto min-h-screen bg-[#0F0F1A] relative">
                {/* 배경 효과 */}
                <div className="absolute inset-0 stars-bg opacity-20" />
                <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />

                <div className="px-4 py-8 relative z-10">
                  {/* 보고서 헤더 - 사용자 페이지와 동일 */}
                  <div className="relative mb-6">
                    <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A572]/10 via-[#D4B896]/20 to-[#C5A572]/10 blur-xl rounded-3xl" />
                    <div className="relative">
                      <ReportHeader report={report} />
                    </div>
                  </div>

                  {/* 사주팔자 시각화 - 사용자 페이지와 동일 */}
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

                  {/* 대운 타임라인 - 사용자 페이지와 동일 */}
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

                  {/* 목차 - 사용자 페이지와 동일 */}
                  {hasSections && (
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
                              className="flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-lg text-sm text-[#F5EFE6] hover:bg-[#2D2D44]/50 transition-colors"
                            >
                              <span className="w-7 text-xs tabular-nums text-[#9B9BAB]">{String(index + 1).padStart(2, '0')}</span>
                              <span className="flex-1">{section.title}</span>
                            </a>
                          ))}
                        </nav>
                      </details>
                    </div>
                  )}

                  {/* 보고서 섹션들 - 사용자 페이지와 동일 */}
                  <div className="space-y-6">
                    {hasSections ? (
                      sections.map((section, index) => (
                        <div
                          id={`section-${section.id}`}
                          key={section.id}
                          className="relative scroll-mt-24 animate-float-up"
                          style={{ animationDelay: `${index * 0.06}s` }}
                        >
                          <ReportSection section={section} index={index} />
                        </div>
                      ))
                    ) : (
                      <div className="card-mystic p-8 text-center">
                        <p className="text-[#9B9BAB]">분석 섹션이 없습니다. &quot;전체 분석 (GPT)&quot; 옵션을 사용해보세요.</p>
                      </div>
                    )}
                  </div>

                  {/* 하단 장식 - 사용자 페이지와 동일 */}
                  <div className="mt-12 flex items-center justify-center gap-2">
                    <div className="w-16 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/40" />
                    <Star className="size-4 text-[#C5A572]/40 fill-[#C5A572]/40" />
                    <div className="w-16 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/40" />
                  </div>
                </div>
              </div>
            )}

            {/* Raw JSON (디버그용) */}
            {rawApiResponse && (
              <Card className="mt-6 bg-[#1A1A2E] border-[#C5A572]/30">
                <details>
                  <summary className="px-6 py-4 cursor-pointer font-medium text-[#9B9BAB] hover:text-[#D4B896] transition">
                    Raw API Response 보기 (디버그용)
                  </summary>
                  <div className="h-[1px] bg-[#C5A572]/20" />
                  <pre className="p-4 text-xs text-[#9B9BAB] overflow-auto max-h-96 bg-[#0F0F1A]">
                    {JSON.stringify(rawApiResponse, null, 2)}
                  </pre>
                </details>
              </Card>
            )}
          </div>
        </div>

        {/* 하단 안내 */}
        <Card className="mt-6 p-4 bg-[#C5A572]/10 border-[#C5A572]/30">
          <div className="text-sm text-[#D4B896]">
            <div className="font-bold mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              컴포넌트 재사용 안내
            </div>
            <ul className="list-disc ml-5 space-y-1 text-[#9B9BAB]">
              <li><strong>ReportHeader</strong>, <strong>ReportSection</strong>: 사용자 페이지와 동일한 컴포넌트</li>
              <li><strong>SajuGrid</strong>, <strong>DaeunTimeline</strong>: 공통 사주 시각화 컴포넌트</li>
              <li>프론트엔드 수정 시 이 프리뷰에도 자동 반영됩니다</li>
              <li>실제 사용자 경험을 정확히 테스트할 수 있습니다</li>
            </ul>
          </div>
        </Card>
      </div>
    </div>
  )
}
