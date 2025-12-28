import { Card, CardContent } from '@/components/ui-base/card'
import { DollarSign, CreditCard, Users, Star } from 'lucide-react'
import { getCoreStatsRPC } from '@/lib/admin/dashboard-data'
import { SkeletonBox } from './SkeletonBox'

export async function KeyMetricsSection() {
  const stats = await getCoreStatsRPC()

  const revenueInManwon = (stats.total_revenue / 10000).toFixed(0)

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* 총 매출 - Hero 카드 (2열) */}
      <Card className="md:col-span-2 bg-gradient-to-br from-emerald-50 via-emerald-50/50 to-teal-50/30 border-emerald-200/60 shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="h-9 w-9 rounded-lg bg-emerald-500 flex items-center justify-center">
                  <DollarSign className="size-5 text-white" />
                </div>
                <span className="text-sm font-medium text-emerald-700">총 매출</span>
              </div>
              <p className="text-5xl font-bold text-emerald-800 tracking-tight">
                {Number(revenueInManwon).toLocaleString()}
                <span className="text-2xl font-semibold text-emerald-600 ml-1">만원</span>
              </p>
            </div>
            <div className="text-right space-y-1">
              <div className="flex items-center gap-1.5 justify-end">
                <CreditCard className="size-4 text-slate-400" />
                <span className="text-xs text-slate-500">결제 건수</span>
              </div>
              <p className="text-2xl font-bold text-slate-700">{stats.total_payments.toLocaleString()}<span className="text-sm font-normal text-slate-500">건</span></p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 총 사용자 */}
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-3">
            <div className="h-10 w-10 rounded-lg bg-indigo-100 flex items-center justify-center">
              <Users className="size-5 text-indigo-600" />
            </div>
            {stats.today.new_users > 0 && (
              <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                오늘 +{stats.today.new_users}
              </span>
            )}
          </div>
          <p className="text-sm font-medium text-slate-500 mb-1">총 사용자</p>
          <p className="text-3xl font-bold text-slate-900">{stats.total_users.toLocaleString()}<span className="text-base font-normal text-slate-500 ml-1">명</span></p>
        </CardContent>
      </Card>

      {/* 평균 별점 */}
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-3">
            <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <Star className="size-5 text-amber-600 fill-amber-500" />
            </div>
          </div>
          <p className="text-sm font-medium text-slate-500 mb-1">평균 별점</p>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-bold text-slate-900">{stats.average_rating.toFixed(1)}</p>
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className={`size-3.5 ${
                    i <= Math.round(stats.average_rating)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-200 fill-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function KeyMetricsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="md:col-span-2 bg-gradient-to-br from-emerald-50 to-teal-50/30 border-emerald-200/60">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <SkeletonBox className="h-9 w-32 mb-3" />
              <SkeletonBox className="h-12 w-40" />
            </div>
            <div className="text-right">
              <SkeletonBox className="h-4 w-16 mb-2" />
              <SkeletonBox className="h-7 w-12" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <SkeletonBox className="h-10 w-10 rounded-lg mb-3" />
          <SkeletonBox className="h-4 w-16 mb-2" />
          <SkeletonBox className="h-8 w-24" />
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <SkeletonBox className="h-10 w-10 rounded-lg mb-3" />
          <SkeletonBox className="h-4 w-16 mb-2" />
          <SkeletonBox className="h-8 w-20" />
        </CardContent>
      </Card>
    </div>
  )
}
