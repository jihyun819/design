import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import { LineChart, BarChart3 } from 'lucide-react'
import { DynamicChart } from '@/components/admin/DynamicChart'
import { getDailyStats } from '@/lib/admin/dashboard-data'
import { SkeletonBox } from './SkeletonBox'

export async function ChartsSection() {
  const dailyStats = await getDailyStats()

  // 7일 합계 계산
  const totalPayments = dailyStats.reduce((sum, d) => sum + (d.payments || 0), 0)
  const totalRevenue = dailyStats.reduce((sum, d) => sum + (d.revenue || 0), 0)
  const totalRevenueManwon = (totalRevenue / 10000).toFixed(0)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                <LineChart className="size-4 text-indigo-600" />
              </div>
              <div>
                <CardTitle className="text-base">일별 결제 추이</CardTitle>
                <p className="text-xs text-slate-400">최근 7일</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-slate-900">{totalPayments}<span className="text-sm font-normal text-slate-500">건</span></p>
              <p className="text-[10px] text-slate-400">7일 합계</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <DynamicChart data={dailyStats} type="line" />
        </CardContent>
      </Card>

      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <BarChart3 className="size-4 text-emerald-600" />
              </div>
              <div>
                <CardTitle className="text-base">매출 트렌드</CardTitle>
                <p className="text-xs text-slate-400">최근 7일</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-slate-900">{Number(totalRevenueManwon).toLocaleString()}<span className="text-sm font-normal text-slate-500">만원</span></p>
              <p className="text-[10px] text-slate-400">7일 합계</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <DynamicChart data={dailyStats} type="area" />
        </CardContent>
      </Card>
    </div>
  )
}

export function ChartsSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SkeletonBox className="h-8 w-8 rounded-lg" />
              <div>
                <SkeletonBox className="h-4 w-24 mb-1" />
                <SkeletonBox className="h-3 w-12" />
              </div>
            </div>
            <div className="text-right">
              <SkeletonBox className="h-6 w-12 mb-1" />
              <SkeletonBox className="h-3 w-10" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <SkeletonBox className="h-[250px] w-full rounded-lg" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SkeletonBox className="h-8 w-8 rounded-lg" />
              <div>
                <SkeletonBox className="h-4 w-24 mb-1" />
                <SkeletonBox className="h-3 w-12" />
              </div>
            </div>
            <div className="text-right">
              <SkeletonBox className="h-6 w-16 mb-1" />
              <SkeletonBox className="h-3 w-10" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <SkeletonBox className="h-[250px] w-full rounded-lg" />
        </CardContent>
      </Card>
    </div>
  )
}
