/**
 * ErrorState Component
 *
 * 관리자 페이지에서 사용되는 공통 에러 상태 컴포넌트
 *
 * SOLID 원칙 적용:
 * - S (Single Responsibility): 에러 UI 표시만 담당
 * - O (Open/Closed): 확장 가능한 props 구조
 */

import { Button } from '@/components/ui-base/button'
import { TriangleAlert, RefreshCw } from 'lucide-react'
import { Card, CardContent } from '@/components/ui-base/card'

interface ErrorStateProps {
  /** 에러 메시지 */
  error: string
  /** 재시도 핸들러 */
  onRetry?: () => void
  /** 페이지 제목 (헤더 표시용) */
  title?: string
  /** 페이지 설명 (헤더 표시용) */
  description?: string
}

export function ErrorState({
  error,
  onRetry,
  title,
  description,
}: ErrorStateProps) {
  return (
    <div className="space-y-6">
      {(title || description) && (
        <div>
          {title && <h2 className="text-2xl font-bold text-slate-900">{title}</h2>}
          {description && <p className="text-sm text-slate-600">{description}</p>}
        </div>
      )}
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <TriangleAlert className="size-5 text-red-600" />
            <div className="flex-1">
              <p className="font-medium text-red-800">오류 발생</p>
              <p className="text-sm text-red-600">{error}</p>
            </div>
            {onRetry && (
              <Button variant="outline" size="sm" onClick={onRetry}>
                <RefreshCw className="size-4 mr-2" />
                다시 시도
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/**
 * InlineErrorState Component
 *
 * 페이지 일부에 인라인으로 표시되는 에러 상태 컴포넌트
 * 헤더 없이 에러 카드만 표시
 */
export function InlineErrorState({
  error,
  onRetry,
}: Omit<ErrorStateProps, 'title' | 'description'>) {
  return (
    <Card className="border-red-200 bg-red-50">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <TriangleAlert className="size-5 text-red-600" />
          <div className="flex-1">
            <p className="font-medium text-red-800">오류 발생</p>
            <p className="text-sm text-red-600">{error}</p>
          </div>
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RefreshCw className="size-4 mr-2" />
              다시 시도
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
