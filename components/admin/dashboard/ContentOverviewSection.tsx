import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import { FileText, BookOpen, MessageSquare, Megaphone, HelpCircle } from 'lucide-react'
import { getContentStats } from '@/lib/admin/dashboard-data'
import { SkeletonBox } from './SkeletonBox'

export async function ContentOverviewSection() {
  const stats = await getContentStats()

  const pendingReviews = stats.external_reviews.pending + stats.external_reviews.manual_review

  const items = [
    {
      icon: FileText,
      label: '보고서 카테고리',
      value: stats.categories.total,
      sub: `${stats.categories.active}개 활성`,
    },
    {
      icon: BookOpen,
      label: '블로그 포스트',
      value: `${stats.blog_posts.published}/${stats.blog_posts.total}`,
      sub: '게시됨',
    },
    {
      icon: MessageSquare,
      label: '리뷰 대기',
      value: pendingReviews,
      sub: '검토 필요',
      warning: pendingReviews > 0,
    },
    {
      icon: Megaphone,
      label: '팝업',
      value: `${stats.popups.active}/${stats.popups.total}`,
      sub: '활성',
    },
    {
      icon: HelpCircle,
      label: '인터랙티브 질문',
      value: `${stats.questions.active}/${stats.questions.total}`,
      sub: '활성',
    },
  ]

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">콘텐츠 현황</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {items.map((item) => (
            <div
              key={item.label}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                item.warning
                  ? 'bg-amber-50/50 border-amber-200 hover:bg-amber-50'
                  : 'bg-slate-50/50 border-slate-100 hover:bg-slate-50'
              }`}
            >
              <item.icon className={`size-4 flex-shrink-0 ${item.warning ? 'text-amber-600' : 'text-slate-400'}`} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`text-lg font-bold ${item.warning ? 'text-amber-700' : 'text-slate-900'}`}>
                    {item.value}
                  </span>
                  {item.warning && <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />}
                </div>
                <p className="text-[11px] text-slate-500 truncate">{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export function ContentOverviewSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-4">
        <SkeletonBox className="h-5 w-24" />
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50/50 border border-slate-100">
              <SkeletonBox className="h-4 w-4" />
              <div>
                <SkeletonBox className="h-5 w-10 mb-1" />
                <SkeletonBox className="h-3 w-16" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
