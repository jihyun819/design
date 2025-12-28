import { Card, CardContent, CardHeader } from '@/components/ui-base/card'

function SkeletonBox({ className }: { className?: string }) {
  return <div className={`animate-pulse bg-slate-200 rounded ${className || ''}`} />
}

function StatsCardSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <SkeletonBox className="h-4 w-24" />
      </CardHeader>
      <CardContent>
        <SkeletonBox className="h-8 w-16 mb-1" />
        <SkeletonBox className="h-3 w-20" />
      </CardContent>
    </Card>
  )
}

function ChartSkeleton() {
  return (
    <Card>
      <CardHeader>
        <SkeletonBox className="h-5 w-32" />
      </CardHeader>
      <CardContent>
        <SkeletonBox className="h-[300px] w-full" />
      </CardContent>
    </Card>
  )
}

/**
 * 관리자 페이지 로딩 스켈레톤
 * Streaming SSR 중 사용자에게 표시되는 로딩 UI
 */
export default function AdminLoading() {
  return (
    <div className="space-y-6">
      {/* 헤더 스켈레톤 */}
      <div>
        <SkeletonBox className="h-8 w-32 mb-2" />
        <SkeletonBox className="h-4 w-48" />
      </div>

      {/* 오늘의 요약 카드 스켈레톤 */}
      <Card className="bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200">
        <CardHeader className="pb-2">
          <SkeletonBox className="h-5 w-28" />
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center gap-3">
              <SkeletonBox className="h-10 w-10 rounded-full" />
              <div>
                <SkeletonBox className="h-4 w-16 mb-1" />
                <SkeletonBox className="h-3 w-24" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <SkeletonBox className="h-10 w-10 rounded-full" />
              <div>
                <SkeletonBox className="h-4 w-16 mb-1" />
                <SkeletonBox className="h-3 w-24" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 핵심 지표 스켈레톤 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCardSkeleton />
        <StatsCardSkeleton />
        <StatsCardSkeleton />
        <StatsCardSkeleton />
      </div>

      {/* 보고서 현황 스켈레톤 */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatsCardSkeleton />
        <StatsCardSkeleton />
        <StatsCardSkeleton />
      </div>

      {/* 콘텐츠 현황 스켈레톤 */}
      <Card>
        <CardHeader>
          <SkeletonBox className="h-5 w-40" />
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-lg border p-4 bg-slate-50">
                <SkeletonBox className="h-4 w-16 mb-2" />
                <SkeletonBox className="h-8 w-20 mb-1" />
                <SkeletonBox className="h-3 w-12" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 차트 스켈레톤 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartSkeleton />
        <ChartSkeleton />
      </div>
    </div>
  )
}
