'use client'

import { memo, useId } from 'react'
import { X, AlertCircle, CheckCircle, Star, Coins, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * 키워드 규칙 타입
 */
export interface KeywordRuleForGuide {
  id: string
  name: string
  target: 'title' | 'content' | 'both'
  condition: 'any_required' | 'all_required' | 'any_optional' | 'none'
  keywords: string[]
  description?: string
  min_count?: number
}

/**
 * 등급 타입
 */
export interface TierInfo {
  id: string
  name: string
  min_score: number
  points: number
  description: string
}

/**
 * ReviewGuideModal 컴포넌트 Props
 */
export interface ReviewGuideModalProps {
  /** 모달 열림 여부 */
  isOpen: boolean
  /** 닫기 콜백 */
  onClose: () => void
  /** 확인 콜백 (가이드 확인 완료 시) */
  onConfirm?: () => void
  /** 키워드 규칙 목록 */
  keywordRules: KeywordRuleForGuide[]
  /** 등급 목록 */
  tiers: TierInfo[]
  /** 로딩 중 */
  loading?: boolean
  /** 추가 클래스명 */
  className?: string
}

/**
 * SEO 최적화 팁 (A등급 달성 조건)
 */
const SEO_OPTIMIZATION_TIPS = [
  { tip: '본문 2,000자 이상 작성', description: '충분한 정보량으로 검색 노출 상승' },
  { tip: '이미지에 대체 텍스트(alt) 포함', description: '럭키베리, 운세 등 키워드 포함' },
  { tip: '소제목(H2, H3) 활용', description: '글의 구조를 명확하게 나눠주세요' },
  { tip: '내부/외부 링크 1개 이상', description: '럭키베리 서비스 링크 권장' },
]

/**
 * 조건에 따른 라벨 및 스타일
 */
function getConditionStyle(condition: string): { label: string; isRequired: boolean } {
  switch (condition) {
    case 'any_required':
    case 'all_required':
      return { label: '필수', isRequired: true }
    case 'any_optional':
      return { label: '권장', isRequired: false }
    default:
      return { label: '', isRequired: false }
  }
}

/**
 * 타겟 라벨
 */
function getTargetLabel(target: string): string {
  switch (target) {
    case 'title':
      return '제목'
    case 'content':
      return '본문'
    case 'both':
      return '제목/본문'
    default:
      return target
  }
}

/**
 * 로딩 스피너
 */
function LoadingSpinner() {
  return (
    <div data-testid="guide-loading" className="flex items-center justify-center py-12">
      <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#C5A572] border-t-transparent" />
    </div>
  )
}

/**
 * 키워드 규칙 섹션
 */
function KeywordRulesSection({ rules }: { rules: KeywordRuleForGuide[] }) {
  if (rules.length === 0) {
    return (
      <div className="text-center py-4 text-[#9B9BAB]">
        키워드 규칙을 불러올 수 없습니다.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {rules.map((rule) => {
        const { isRequired } = getConditionStyle(rule.condition)
        return (
          <div
            key={rule.id}
            className={cn(
              'p-3 rounded-lg border',
              isRequired
                ? 'bg-red-500/5 border-red-500/20'
                : 'bg-yellow-500/5 border-yellow-500/20'
            )}
            data-testid={isRequired ? `rule-required-${rule.id}` : `rule-optional-${rule.id}`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {isRequired ? (
                  <AlertCircle className="size-4 text-red-400" />
                ) : (
                  <CheckCircle className="size-4 text-yellow-400" />
                )}
                <span className={cn(
                  'font-medium text-sm',
                  isRequired ? 'text-red-400' : 'text-yellow-400'
                )}>
                  {rule.name}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#9B9BAB] bg-[#1A1A2E]/60 px-2 py-0.5 rounded">
                  {getTargetLabel(rule.target)}
                </span>
                <span className={cn(
                  'text-xs px-2 py-0.5 rounded',
                  isRequired
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-yellow-500/20 text-yellow-400'
                )}>
                  {isRequired ? '필수' : '권장'}
                </span>
              </div>
            </div>

            {rule.description && (
              <p className="text-xs text-[#9B9BAB] mb-2">{rule.description}</p>
            )}

            <div className="flex flex-wrap gap-1.5">
              {rule.keywords.map((keyword, idx) => (
                <span
                  key={idx}
                  className="text-xs px-2 py-0.5 rounded bg-[#1A1A2E] text-[#D4B896] border border-[#C5A572]/20"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/**
 * 등급 섹션
 */
function TiersSection({ tiers }: { tiers: TierInfo[] }) {
  if (tiers.length === 0) {
    return null
  }

  return (
    <div className="space-y-3">
      {tiers.map((tier, index) => (
        <div
          key={tier.id}
          className={cn(
            'p-3 rounded-lg border flex items-center justify-between',
            index === 0
              ? 'bg-[#C5A572]/10 border-[#C5A572]/30'
              : 'bg-[#0F0F1A]/60 border-[#C5A572]/10'
          )}
        >
          <div className="flex items-center gap-3">
            <div className={cn(
              'w-10 h-10 rounded-full flex items-center justify-center',
              index === 0
                ? 'bg-[#C5A572]/20'
                : index === 1
                  ? 'bg-gray-400/20'
                  : 'bg-amber-700/20'
            )}>
              <Star className={cn(
                'size-5',
                index === 0
                  ? 'text-[#C5A572]'
                  : index === 1
                    ? 'text-gray-400'
                    : 'text-amber-700'
              )} />
            </div>
            <div>
              <p className="font-medium text-[#F5EFE6]">{tier.name}</p>
              <p className="text-xs text-[#9B9BAB]">{tier.description}</p>
            </div>
          </div>
          <div className="text-right">
            <p className={cn(
              'font-bold',
              index === 0 ? 'text-[#D4B896]' : 'text-[#F5EFE6]'
            )}>
              {tier.points.toLocaleString()}P
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}

/**
 * 리뷰 작성 가이드 모달 컴포넌트
 *
 * 블로그 리뷰 작성 시 필요한 정보를 안내합니다.
 * - 작성 가이드
 * - 필수 키워드 목록
 * - 등급별 포인트 안내
 */
export const ReviewGuideModal = memo(function ReviewGuideModal({
  isOpen,
  onClose,
  onConfirm,
  keywordRules,
  tiers,
  loading = false,
  className,
}: ReviewGuideModalProps) {
  // 확인 버튼 핸들러
  const handleConfirm = () => {
    onConfirm?.()
    onClose()
  }
  const titleId = useId()

  if (!isOpen) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 백드롭 */}
      <div
        data-testid="modal-backdrop"
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* 모달 */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'relative z-10 w-full max-w-lg max-h-[85vh] overflow-auto',
          'bg-[#1A1A2E] border border-[#C5A572]/30 rounded-2xl shadow-xl',
          'm-4',
          className
        )}
      >
        {/* 상단 장식 */}
        <div className="h-[2px] absolute top-0 left-0 right-0 bg-gradient-to-r from-transparent via-[#C5A572] to-transparent rounded-t-2xl" />

        {/* 헤더 */}
        <div className="sticky top-0 bg-[#1A1A2E] p-4 border-b border-[#C5A572]/20 flex items-center justify-between z-10">
          <h2
            id={titleId}
            className="text-lg font-bold text-[#F5EFE6]"
            style={{ fontFamily: "'Noto Serif KR', serif" }}
          >
            블로그 리뷰 작성 가이드
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/5 transition-colors text-[#9B9BAB] hover:text-[#F5EFE6]"
            aria-label="닫기"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* 콘텐츠 */}
        <div className="p-4 space-y-6">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <>
              {/* 필수 키워드 */}
              <section>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[#F5EFE6] mb-3">
                  <AlertCircle className="size-4 text-[#C5A572]" />
                  필수 키워드
                </h3>
                <KeywordRulesSection rules={keywordRules} />
              </section>

              {/* 등급별 포인트 */}
              {tiers.length > 0 && (
                <section>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-[#F5EFE6] mb-3">
                    <Coins className="size-4 text-[#C5A572]" />
                    등급별 포인트
                  </h3>
                  <TiersSection tiers={tiers} />
                </section>
              )}

              {/* SEO 최적화 팁 (A등급 달성 조건) */}
              <section className="bg-[#C5A572]/5 border border-[#C5A572]/20 rounded-xl p-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[#F5EFE6] mb-3">
                  <TrendingUp className="size-4 text-[#C5A572]" />
                  A등급 달성 조건 (SEO 최적화)
                </h3>
                <ul className="space-y-2.5">
                  {SEO_OPTIMIZATION_TIPS.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle className="size-4 text-[#C5A572] mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-[#F5EFE6] font-medium">{item.tip}</p>
                        <p className="text-xs text-[#9B9BAB]">{item.description}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 유의사항 */}
              <section className="bg-[#0F0F1A]/60 border border-[#C5A572]/20 rounded-xl p-4">
                <p className="text-xs text-[#9B9BAB] leading-relaxed">
                  <strong className="text-[#D4B896]">유의사항:</strong>{' '}
                  부적절한 내용이나 허위 리뷰는 승인이 거부될 수 있습니다.
                  서비스 이용 경험을 바탕으로 성실하게 작성해주세요.
                </p>
              </section>
            </>
          )}
        </div>

        {/* 푸터 */}
        <div className="sticky bottom-0 bg-[#1A1A2E] p-4 border-t border-[#C5A572]/20">
          <button
            onClick={handleConfirm}
            className="w-full py-3 rounded-xl font-medium btn-gold transition-colors"
            aria-label="확인 완료"
          >
            ✓ 확인했습니다
          </button>
        </div>
      </div>
    </div>
  )
})

ReviewGuideModal.displayName = 'ReviewGuideModal'
