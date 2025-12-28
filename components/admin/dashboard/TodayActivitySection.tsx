import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import { UserPlus, FileText, Clock, ShoppingCart } from 'lucide-react'
import { getCoreStatsRPC, getProductClickStats } from '@/lib/admin/dashboard-data'
import { SkeletonBox } from './SkeletonBox'
import { StatItem } from './StatItem'

export async function TodayActivitySection() {
  const [stats, clickStats] = await Promise.all([getCoreStatsRPC(), getProductClickStats()])

  const clickChangeRate =
    clickStats.yesterday_total > 0
      ? Math.round(((clickStats.today_total - clickStats.yesterday_total) / clickStats.yesterday_total) * 100)
      : clickStats.today_total > 0
        ? 100
        : 0

  const now = new Date()
  const timeString = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <div className="relative">
              <div className="h-2 w-2 rounded-full bg-emerald-500" />
              <div className="absolute inset-0 h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            </div>
            오늘의 활동
          </CardTitle>
          <span className="text-xs text-slate-400 font-normal">
            {timeString} 기준
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatItem
            icon={UserPlus}
            label="신규 가입"
            value={stats.today.new_users}
            variant="primary"
          />
          <StatItem
            icon={FileText}
            label="보고서 생성"
            value={stats.today.completed_reports}
            variant="success"
          />
          <StatItem
            icon={Clock}
            label="대기 중"
            value={stats.reports.pending}
            variant="warning"
            warning={stats.reports.pending > 0}
          />
          <StatItem
            icon={ShoppingCart}
            label="상품 클릭"
            value={clickStats.today_total}
            subValue={`리포트 ${clickStats.today_report} / 샵 ${clickStats.today_lucky_shop}`}
            trend={clickChangeRate}
            variant="default"
          />
        </div>
      </CardContent>
    </Card>
  )
}

export function TodayActivitySkeleton() {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <SkeletonBox className="h-5 w-28" />
          <SkeletonBox className="h-4 w-16" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">
              <SkeletonBox className="h-11 w-11 rounded-xl" />
              <div className="flex-1">
                <SkeletonBox className="h-6 w-12 mb-1" />
                <SkeletonBox className="h-3 w-16" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
