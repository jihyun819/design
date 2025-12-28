'use client'

import { Badge } from '@/components/ui-base/badge'
import { Report, CustomerInfoBasic, ProductCategory, ReportStatus } from '@/types/report'
import {
  getReportStatusText,
  getReportStatusColor,
  getReportStatusIcon,
  getReopenRemainingDays
} from '@/lib/report/status'
import { formatKoreanDate, formatDateTime } from '@/lib/date/format'

interface ReportHeaderProps {
  report: {
    id: string
    status: ReportStatus
    created_at: string
    completed_at?: string | null
    reopen_until?: string | null
    error_message?: string | null
    customer_info?: CustomerInfoBasic
    category?: ProductCategory | null
  }
}

export default function ReportHeader({ report }: ReportHeaderProps) {
  const remainingDays = getReopenRemainingDays(report.reopen_until)

  return (
    <div className="card-mystic overflow-hidden">
      {/* 상단 장식 영역 */}
      <div className="relative bg-gradient-to-r from-[#1A1A2E] via-[#2D2D44] to-[#1A1A2E] px-6 py-4">
        {/* 별 장식 */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-2 left-[10%] text-[#C5A572]/30 text-xs animate-twinkle">✦</div>
          <div className="absolute top-4 left-[30%] text-[#D4B896]/20 text-[10px] animate-twinkle" style={{ animationDelay: '0.5s' }}>✧</div>
          <div className="absolute top-1 right-[20%] text-[#C5A572]/25 text-xs animate-twinkle" style={{ animationDelay: '1s' }}>✦</div>
          <div className="absolute bottom-2 right-[40%] text-[#D4B896]/30 text-[10px] animate-twinkle" style={{ animationDelay: '1.5s' }}>✧</div>
        </div>

        {/* 카테고리 및 상태 */}
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* 아이콘 */}
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-[#C5A572]/20 to-[#D4B896]/10 flex items-center justify-center border border-[#C5A572]/30 glow-gold">
              <span className="text-2xl">☯</span>
            </div>

            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gold-gradient font-serif tracking-tight">
                {report.category?.name || '사주 보고서'}
              </h1>
              {report.category?.description && (
                <p className="text-sm text-[#F5EFE6]/60 mt-1">
                  {report.category.description}
                </p>
              )}
            </div>
          </div>

          <Badge
            variant="outline"
            className={`${getReportStatusColor(report.status)} text-sm px-3 py-1.5 border-current/30 bg-current/10`}
          >
            {getReportStatusIcon(report.status)} {getReportStatusText(report.status)}
          </Badge>
        </div>
      </div>

      {/* 금빛 구분선 */}
      <div className="divider-gold" />

      {/* 고객 정보 섹션 */}
      {report.customer_info && (
        <div className="px-6 py-5 bg-[#1A1A2E]/50">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-[#C5A572]">◈</span>
            <h3 className="text-sm font-medium text-[#D4B896] tracking-wide uppercase">고객 정보</h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <InfoCard label="성함" value={report.customer_info.name} />
            <InfoCard
              label="성별"
              value={report.customer_info.gender === 'male' ? '남성 (乾)' : '여성 (坤)'}
            />
            <InfoCard
              label="생년월일"
              value={`${formatKoreanDate(report.customer_info.birth_date)} (${report.customer_info.is_lunar ? '음력' : '양력'})`}
            />
            <InfoCard label="출생시간" value={report.customer_info.birth_time} />
          </div>
        </div>
      )}

      {/* 금빛 구분선 */}
      <div className="divider-gold" />

      {/* 보고서 메타 정보 */}
      <div className="px-6 py-4 bg-[#0F0F1A]/30">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <MetaItem label="생성일" value={formatDateTime(report.created_at)} />

          {report.completed_at && (
            <MetaItem label="완료일" value={formatDateTime(report.completed_at)} />
          )}

          {report.reopen_until && (
            <MetaItem
              label="열람 기간"
              value={
                remainingDays > 0
                  ? `${formatKoreanDate(report.reopen_until)} (${remainingDays}일 남음)`
                  : '만료됨'
              }
              highlight={remainingDays > 0 ? 'positive' : 'negative'}
            />
          )}
        </div>
      </div>

      {/* 에러 메시지 */}
      {report.error_message && (
        <>
          <div className="divider-gold" />
          <div className="px-6 py-4">
            <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <span className="text-red-400 mt-0.5">⚠</span>
                <div>
                  <p className="text-sm font-medium text-red-300 mb-1">
                    오류가 발생했습니다
                  </p>
                  <p className="text-sm text-red-400/80">
                    {report.error_message}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 하단 장식 */}
      <div className="px-6 pb-4 pt-2">
        <div className="flex justify-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-px bg-gradient-to-r from-transparent to-[#C5A572]/50" />
            <span className="text-[#C5A572]/60 text-xs">✧ ☯ ✧</span>
            <div className="w-8 h-px bg-gradient-to-l from-transparent to-[#C5A572]/50" />
          </div>
        </div>
      </div>
    </div>
  )
}

// 정보 카드 컴포넌트
function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#2D2D44]/50 rounded-lg p-3 border border-[#C5A572]/10 hover:border-[#C5A572]/30 transition-colors">
      <p className="text-xs text-[#F5EFE6]/50 mb-1">{label}</p>
      <p className="font-medium text-[#F5EFE6] text-sm">{value}</p>
    </div>
  )
}

// 메타 정보 아이템 컴포넌트
function MetaItem({
  label,
  value,
  highlight
}: {
  label: string
  value: string
  highlight?: 'positive' | 'negative'
}) {
  const valueColor = highlight === 'positive'
    ? 'text-green-400'
    : highlight === 'negative'
      ? 'text-red-400'
      : 'text-[#F5EFE6]'

  return (
    <div className="flex items-center gap-2">
      <span className="text-[#F5EFE6]/50">{label}:</span>
      <span className={`font-medium ${valueColor}`}>{value}</span>
    </div>
  )
}
