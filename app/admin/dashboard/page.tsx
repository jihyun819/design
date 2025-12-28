import { Suspense } from 'react'
import {
  KeyMetricsSection,
  KeyMetricsSkeleton,
  TodayActivitySection,
  TodayActivitySkeleton,
  ContentOverviewSection,
  ContentOverviewSkeleton,
  ChartsSection,
  ChartsSkeleton,
} from '@/components/admin/dashboard'

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      {/* 헤더 */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">대시보드</h2>
        <p className="text-slate-500 text-sm mt-1">핵심 지표와 오늘의 활동을 한눈에 확인하세요</p>
      </div>

      {/* 핵심 KPI - Hero 영역 */}
      <Suspense fallback={<KeyMetricsSkeleton />}>
        <KeyMetricsSection />
      </Suspense>

      {/* 오늘의 실시간 모니터링 */}
      <Suspense fallback={<TodayActivitySkeleton />}>
        <TodayActivitySection />
      </Suspense>

      {/* 콘텐츠 현황 */}
      <Suspense fallback={<ContentOverviewSkeleton />}>
        <ContentOverviewSection />
      </Suspense>

      {/* 트렌드 차트 */}
      <Suspense fallback={<ChartsSkeleton />}>
        <ChartsSection />
      </Suspense>
    </div>
  )
}
