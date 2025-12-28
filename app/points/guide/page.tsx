/**
 * 포인트 안내 페이지
 *
 * /points/guide
 *
 * 포인트 적립 방법, 사용 방법, 정책 안내
 */

import { Metadata } from 'next'
import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import {
  Star,
  Gift,
  FileText,
  CheckCircle,
  Clock,
  AlertTriangle,
  ArrowRight,
  Sparkles,
} from 'lucide-react'

export const metadata: Metadata = {
  title: '포인트 안내 | 럭키베리 운세',
  description: '럭키베리 포인트 적립 방법, 기프티콘 교환 안내, 포인트 정책을 확인하세요.',
  openGraph: {
    title: '포인트 안내 | 럭키베리 운세',
    description: '럭키베리 포인트 적립 방법, 기프티콘 교환 안내, 포인트 정책을 확인하세요.',
  },
}

// 등급별 포인트 정보
const POINT_TIERS = [
  {
    id: 'A',
    name: 'A등급',
    label: '우수',
    points: 5000,
    pointsDisplay: '5,000P',
    scoreRange: '80점 이상',
    description: '상세하고 진정성 있는 리뷰',
    color: 'from-amber-500 to-yellow-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
    textColor: 'text-amber-400',
  },
  {
    id: 'B',
    name: 'B등급',
    label: '양호',
    points: 3000,
    pointsDisplay: '3,000P',
    scoreRange: '50~79점',
    description: '핵심 내용이 포함된 리뷰',
    color: 'from-slate-400 to-slate-300',
    bgColor: 'bg-slate-500/10',
    borderColor: 'border-slate-500/30',
    textColor: 'text-slate-300',
  },
  {
    id: 'C',
    name: 'C등급',
    label: '기본',
    points: 1000,
    pointsDisplay: '1,000P',
    scoreRange: '0~49점',
    description: '간단한 후기 작성',
    color: 'from-orange-600 to-orange-500',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
    textColor: 'text-orange-400',
  },
]

// 등급 산정 기준
const SCORING_CRITERIA = [
  {
    title: '키워드 매칭',
    description: '필수 키워드 포함 여부 (사주, 운세, 분석, 결과 등)',
    icon: FileText,
  },
  {
    title: '콘텐츠 품질',
    description: '글자 수, 이미지 포함, 구체적인 경험 서술',
    icon: Star,
  },
  {
    title: '진정성',
    description: '실제 서비스 이용 경험이 담긴 진솔한 후기',
    icon: CheckCircle,
  },
]

// 포인트 사용 방법
const USAGE_METHODS = [
  {
    step: 1,
    title: '기프티콘 교환',
    description: '적립된 포인트로 스타벅스, 편의점 등 다양한 기프티콘 교환',
    icon: Gift,
  },
]

// 포인트 정책
const POLICIES = [
  {
    title: '유효기간',
    value: '만료 없음',
    description: '적립된 포인트는 별도의 유효기간이 없습니다.',
    icon: Clock,
    highlight: true,
  },
  {
    title: '일일 적립 한도',
    value: '20,000P',
    description: '하루 최대 20,000P까지 적립 가능합니다.',
    icon: Sparkles,
    highlight: false,
  },
  {
    title: '교환 횟수 제한',
    value: '일 5회',
    description: '하루 최대 5회까지 기프티콘 교환이 가능합니다.',
    icon: Gift,
    highlight: false,
  },
  {
    title: '취소/환불',
    value: '불가',
    description: '교환 완료된 기프티콘은 취소 및 환불이 불가합니다.',
    icon: AlertTriangle,
    highlight: false,
  },
]

export default function PointGuidePage() {
  return (
    <div
      data-testid="point-guide-container"
      className="min-h-screen bg-[#0D0D1A]"
    >
      {/* 모바일 비율 컨테이너 */}
      <div className="flex justify-center">
        <div className="w-full max-w-md bg-[#0F0F1A] relative min-h-screen">
          <PageHeader />
          {/* 배경 효과 */}
          <div className="absolute inset-0 stars-bg opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />
          <main className="px-4 py-6 pb-24 relative z-10">
          {/* 페이지 타이틀 */}
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold text-[#F5EFE6] mb-2">포인트 안내</h1>
            <p className="text-sm text-[#9B9BAB]">
              포인트를 적립하고 기프티콘으로 교환하는 방법을 안내해드립니다
            </p>
          </div>

          {/* 포인트 적립 방법 섹션 */}
          <section className="mb-10">
            <h2 className="text-lg font-bold text-[#F5EFE6] mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-[#C5A572]" />
              포인트 적립 방법
            </h2>

            <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-4 mb-4">
              <p className="text-sm text-[#D4B896] mb-3 font-medium">
                블로그 리뷰 작성 시 등급별 포인트 지급
              </p>

              {/* 등급별 카드 */}
              <div className="space-y-3">
                {POINT_TIERS.map((tier) => (
                  <div
                    key={tier.id}
                    className={`relative overflow-hidden rounded-lg border ${tier.borderColor} ${tier.bgColor} p-4`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full bg-gradient-to-br ${tier.color} flex items-center justify-center shadow-lg`}
                        >
                          <span className="text-sm font-bold text-[#0D0D1A]">{tier.id}</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#F5EFE6]">{tier.name}</span>
                            <span className={`text-xs ${tier.textColor}`}>({tier.label})</span>
                          </div>
                          <p className="text-xs text-[#9B9BAB]">{tier.description}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-xl font-bold ${tier.textColor}`}>
                          {tier.pointsDisplay}
                        </span>
                        <p className="text-xs text-[#9B9BAB]">{tier.scoreRange}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 등급 산정 기준 */}
            <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-4">
              <p className="text-sm text-[#D4B896] mb-3 font-medium">등급 산정 기준</p>
              <div className="space-y-3">
                {SCORING_CRITERIA.map((criteria, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#C5A572]/10 flex items-center justify-center flex-shrink-0">
                      <criteria.icon className="w-4 h-4 text-[#C5A572]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#F5EFE6]">{criteria.title}</p>
                      <p className="text-xs text-[#9B9BAB]">{criteria.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 포인트 사용 방법 섹션 */}
          <section className="mb-10">
            <h2 className="text-lg font-bold text-[#F5EFE6] mb-4 flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#C5A572]" />
              포인트 사용 방법
            </h2>

            <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-4 mb-4">
              {USAGE_METHODS.map((method) => (
                <div key={method.step} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C5A572] to-[#A68B5B] flex items-center justify-center flex-shrink-0">
                    <method.icon className="w-5 h-5 text-[#0D0D1A]" />
                  </div>
                  <div>
                    <p className="font-medium text-[#F5EFE6]">{method.title}</p>
                    <p className="text-sm text-[#9B9BAB] mt-1">{method.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* 기프트샵 링크 버튼 */}
            <Link
              href="/giftshop"
              className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-gradient-to-r from-[#C5A572] to-[#A68B5B] text-[#0D0D1A] font-bold rounded-lg hover:opacity-90 transition-opacity"
            >
              기프티콘 교환하러 가기
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>

          {/* 포인트 정책 섹션 */}
          <section className="mb-10">
            <h2 className="text-lg font-bold text-[#F5EFE6] mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#C5A572]" />
              포인트 정책
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {POLICIES.map((policy, index) => (
                <div
                  key={index}
                  className={`bg-[#1A1A2E] rounded-xl border ${
                    policy.highlight ? 'border-[#C5A572]/40' : 'border-[#C5A572]/20'
                  } p-4`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <policy.icon
                      className={`w-4 h-4 ${policy.highlight ? 'text-[#C5A572]' : 'text-[#9B9BAB]'}`}
                    />
                    <span className="text-xs text-[#9B9BAB]">{policy.title}</span>
                  </div>
                  <p
                    className={`text-lg font-bold ${policy.highlight ? 'text-[#C5A572]' : 'text-[#F5EFE6]'}`}
                  >
                    {policy.value}
                  </p>
                  <p className="text-xs text-[#9B9BAB] mt-1">{policy.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 추가 안내 */}
          <section className="bg-[#1A1A2E]/50 rounded-xl border border-[#C5A572]/10 p-4">
            <p className="text-xs text-[#9B9BAB] leading-relaxed">
              * 포인트는 블로그 리뷰 승인 완료 후 자동으로 지급됩니다.
              <br />
              * 부정한 방법으로 포인트를 적립할 경우 포인트가 회수되며, 서비스 이용이 제한될 수
              있습니다.
              <br />* 문의사항은 고객센터로 연락 부탁드립니다.
            </p>
          </section>
          </main>

          {/* Footer */}
          <footer className="bg-[#1A1A2E] border-t border-[#C5A572]/20 py-6 px-4">
            <div className="text-center text-xs text-[#9B9BAB]">
              <p>&copy; 2026 럭키베리 운세 풀이</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  )
}
