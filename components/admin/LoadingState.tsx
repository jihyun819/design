/**
 * LoadingState Component
 *
 * 관리자 페이지에서 사용되는 공통 로딩 상태 컴포넌트
 *
 * SOLID 원칙 적용:
 * - S (Single Responsibility): 로딩 UI 표시만 담당
 * - O (Open/Closed): 확장 가능한 props 구조
 */

import { Loader2 } from 'lucide-react'

interface LoadingStateProps {
  /** 로딩 메시지 제목 */
  title?: string
  /** 로딩 메시지 부제목 */
  subtitle?: string
  /** 로딩 컨테이너 최소 높이 */
  minHeight?: string
}

export function LoadingState({
  title = '로딩 중...',
  subtitle = '잠시만 기다려주세요',
  minHeight = 'h-64',
}: LoadingStateProps) {
  return (
    <div className={`flex ${minHeight} items-center justify-center`}>
      <div className="text-center">
        <Loader2 className="size-8 animate-spin text-slate-400 mx-auto mb-4" />
        <div className="text-lg font-medium text-slate-700">{title}</div>
        <div className="text-sm text-slate-500">{subtitle}</div>
      </div>
    </div>
  )
}
