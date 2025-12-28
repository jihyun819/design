'use client'

import { useState, memo } from 'react'
import { AlertCircle, CheckCircle, XCircle, ChevronDown, ChevronUp, RefreshCw, Link2Off } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * 키워드 빈도 정보
 */
export interface KeywordFrequency {
  keyword: string
  count: number
}

/**
 * 규칙 검사 결과
 */
export interface RuleCheckResult {
  rule_id: string
  rule_name: string
  passed: boolean
  message: string
  keyword_frequencies: KeywordFrequency[]
}

/**
 * 에러 타입
 */
export type VerificationErrorType =
  | 'url_access_failed'
  | 'crawl_failed'
  | 'keyword_mismatch'
  | 'content_too_short'
  | 'unknown'

/**
 * VerificationFailureDetail 컴포넌트 Props
 */
export interface VerificationFailureDetailProps {
  /** 상태 (rejected 또는 manual_review) */
  status: 'rejected' | 'manual_review'
  /** 관리자 코멘트 */
  adminComment?: string
  /** 실패한 규칙 목록 */
  failedRules?: RuleCheckResult[]
  /** 에러 타입 */
  errorType?: VerificationErrorType
  /** 재제출 콜백 */
  onResubmit?: () => void
  /** 접기/펼치기 가능 여부 */
  collapsible?: boolean
  /** 추가 클래스명 */
  className?: string
}

/**
 * URL 접근 불가 에러 안내
 */
function UrlAccessErrorGuide() {
  return (
    <div className="mt-4 p-4 bg-[#0F0F1A]/60 border border-[#C5A572]/20 rounded-xl">
      <div className="flex items-center gap-2 mb-3">
        <Link2Off className="size-4 text-red-400" />
        <span className="font-medium text-[#F5EFE6]">URL 접근 문제 해결 방법</span>
      </div>
      <ul className="space-y-2 text-sm text-[#9B9BAB]">
        <li className="flex items-start gap-2">
          <span className="text-[#C5A572]">1.</span>
          <span>URL이 올바른지 확인해주세요. (오타, 특수문자 등)</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="text-[#C5A572]">2.</span>
          <span>비공개 글인 경우 공개로 변경해주세요.</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="text-[#C5A572]">3.</span>
          <span>모바일 URL이 아닌 PC 버전 URL을 사용해주세요.</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="text-[#C5A572]">4.</span>
          <span>삭제된 글이 아닌지 확인해주세요.</span>
        </li>
      </ul>
    </div>
  )
}

/**
 * 규칙 체크리스트 아이템
 */
function RuleCheckItem({ rule }: { rule: RuleCheckResult }) {
  return (
    <div className="p-3 bg-[#0F0F1A]/40 border border-[#C5A572]/10 rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {rule.passed ? (
            <CheckCircle
              className="size-4 text-green-400"
              data-testid={`rule-passed-${rule.rule_id}`}
            />
          ) : (
            <XCircle
              className="size-4 text-red-400"
              data-testid={`rule-failed-${rule.rule_id}`}
            />
          )}
          <span className={cn(
            'font-medium text-sm',
            rule.passed ? 'text-green-400' : 'text-red-400'
          )}>
            {rule.rule_name}
          </span>
        </div>
        <span className={cn(
          'text-xs px-2 py-0.5 rounded',
          rule.passed
            ? 'bg-green-500/10 text-green-400'
            : 'bg-red-500/10 text-red-400'
        )}>
          {rule.passed ? '통과' : '미충족'}
        </span>
      </div>

      {!rule.passed && rule.message && (
        <p className="text-xs text-[#9B9BAB] mb-2">{rule.message}</p>
      )}

      {/* 키워드 빈도 표시 */}
      {rule.keyword_frequencies && rule.keyword_frequencies.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {rule.keyword_frequencies.map((kf, idx) => (
            <span
              key={idx}
              className={cn(
                'text-xs px-2 py-0.5 rounded border',
                kf.count > 0
                  ? 'bg-green-500/10 border-green-500/30 text-green-400'
                  : 'bg-[#1A1A2E] border-[#C5A572]/20 text-[#9B9BAB]'
              )}
            >
              {kf.keyword}
              <span className="ml-1 opacity-75">{kf.count}회</span>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * 검증 실패 상세 안내 컴포넌트
 *
 * 리뷰 검증이 실패했을 때 사유와 재제출 가이드를 표시합니다.
 */
export const VerificationFailureDetail = memo(function VerificationFailureDetail({
  status,
  adminComment,
  failedRules = [],
  errorType,
  onResubmit,
  collapsible = false,
  className,
}: VerificationFailureDetailProps) {
  const [isExpanded, setIsExpanded] = useState(!collapsible)

  const isRejected = status === 'rejected'
  const headerBgColor = isRejected ? 'bg-red-500/10' : 'bg-orange-500/10'
  const headerBorderColor = isRejected ? 'border-red-500/30' : 'border-orange-500/30'
  const headerTextColor = isRejected ? 'text-red-400' : 'text-orange-400'

  return (
    <div
      data-testid="verification-failure-detail"
      className={cn(
        'rounded-xl overflow-hidden border',
        headerBorderColor,
        className
      )}
    >
      {/* 헤더 */}
      <div className={cn('p-4', headerBgColor)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className={cn('size-5', headerTextColor)} />
            <span className={cn('font-semibold', headerTextColor)}>
              {isRejected ? '리뷰가 거절되었습니다' : '추가 검토가 필요합니다'}
            </span>
          </div>

          {collapsible && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className={cn(
                'flex items-center gap-1 text-sm px-3 py-1 rounded-lg',
                'hover:bg-white/5 transition-colors',
                headerTextColor
              )}
              aria-label={isExpanded ? '접기' : '상세 보기'}
            >
              {isExpanded ? (
                <>
                  접기
                  <ChevronUp className="size-4" />
                </>
              ) : (
                <>
                  상세 보기
                  <ChevronDown className="size-4" />
                </>
              )}
            </button>
          )}
        </div>

        {/* 관리자 코멘트 */}
        {adminComment && (
          <p className="mt-2 text-sm text-[#F5EFE6]">{adminComment}</p>
        )}

        {/* 개선 안내 (manual_review) */}
        {status === 'manual_review' && (
          <p className="mt-2 text-sm text-[#9B9BAB]">
            아래 조건을 충족하면 승인 가능성이 높아집니다.
          </p>
        )}
      </div>

      {/* 콘텐츠 */}
      {isExpanded && (
        <div className="p-4 bg-[#1A1A2E]/50">
          {/* URL 접근 에러 가이드 */}
          {errorType === 'url_access_failed' && <UrlAccessErrorGuide />}

          {/* 규칙 체크리스트 */}
          {failedRules.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-[#F5EFE6] flex items-center gap-2">
                <span>키워드 체크리스트</span>
                <span className="text-xs text-[#9B9BAB] font-normal">
                  ({failedRules.filter((r) => r.passed).length}/{failedRules.length} 통과)
                </span>
              </h4>

              <div className="space-y-2">
                {failedRules.map((rule) => (
                  <RuleCheckItem key={rule.rule_id} rule={rule} />
                ))}
              </div>
            </div>
          )}

          {/* 재제출 버튼 */}
          {onResubmit && (
            <button
              onClick={onResubmit}
              className={cn(
                'mt-4 w-full flex items-center justify-center gap-2',
                'py-3 rounded-xl font-medium transition-all',
                'bg-[#C5A572]/20 hover:bg-[#C5A572]/30',
                'border border-[#C5A572]/30 hover:border-[#C5A572]/50',
                'text-[#D4B896]'
              )}
            >
              <RefreshCw className="size-4" />
              다시 제출하기
            </button>
          )}
        </div>
      )}
    </div>
  )
})

VerificationFailureDetail.displayName = 'VerificationFailureDetail'
