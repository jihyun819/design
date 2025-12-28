'use client'

import { Suspense, lazy } from 'react'
import { DailyStats } from '@/types/admin'

// React.lazy로 코드 스플리팅 (next/dynamic의 webpack 청크 이슈 방지)
// @see https://github.com/vercel/next.js/issues/61995
const AnalyticsChart = lazy(() =>
  import('@/components/admin/AnalyticsChart').then((mod) => ({ default: mod.AnalyticsChart }))
)

function ChartLoading() {
  return (
    <div className="h-[300px] flex items-center justify-center bg-slate-50 rounded-lg">
      <div className="animate-pulse text-slate-400">차트 로딩 중...</div>
    </div>
  )
}

interface DynamicChartProps {
  data: DailyStats[]
  type: 'line' | 'area'
}

/**
 * 동적 차트 래퍼 - Client Component
 * React.lazy + Suspense로 코드 스플리팅
 */
export function DynamicChart({ data, type }: DynamicChartProps) {
  if (data.length === 0) {
    return <p className="text-center text-slate-500 py-8">데이터가 없습니다</p>
  }

  return (
    <Suspense fallback={<ChartLoading />}>
      <AnalyticsChart data={data} type={type} />
    </Suspense>
  )
}
