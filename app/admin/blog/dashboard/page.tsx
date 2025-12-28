'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui-base/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import { BlogDashboardStats } from '@/types/blog'
import { adminApi } from '@/lib/api-client'
import { StatCard, RecentAIDrafts } from '@/components/admin/blog/dashboard'

export default function BlogDashboardPage() {
  const [stats, setStats] = useState<BlogDashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isPublishing, setIsPublishing] = useState(false)

  const fetchStats = async () => {
    try {
      setIsLoading(true)
      const response = await adminApi.get('/api/admin/blog/stats?period=7d')
      if (!response.ok) throw new Error('Failed to fetch stats')
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  const handlePublish = async (id: string) => {
    if (!confirm('이 글을 발행하시겠습니까?')) return

    try {
      setIsPublishing(true)
      const response = await adminApi.post('/api/admin/blog/bulk-action', {
        action: 'publish',
        post_ids: [id],
      })

      if (!response.ok) throw new Error('Failed to publish')

      alert('글이 발행되었습니다.')
      fetchStats()
    } catch (error) {
      console.error('Publish error:', error)
      alert('발행에 실패했습니다.')
    } finally {
      setIsPublishing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-500">로딩 중...</p>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-500">통계를 불러올 수 없습니다.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">블로그 대시보드</h2>
          <p className="text-slate-600">AI 자동 생성 블로그 현황을 확인합니다</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/blog">
            <Button variant="outline">← 목록으로</Button>
          </Link>
          <Link href="/admin/blog/settings">
            <Button variant="outline">⚙️ 설정</Button>
          </Link>
        </div>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="전체 글"
          value={stats.total_posts}
          icon="📝"
        />
        <StatCard
          title="초안 대기"
          value={stats.draft_posts}
          subtitle="승인 필요"
          icon="📋"
        />
        <StatCard
          title="AI 생성"
          value={stats.ai_posts}
          subtitle={`전체의 ${stats.total_posts > 0 ? Math.round((stats.ai_posts / stats.total_posts) * 100) : 0}%`}
          icon="🤖"
        />
        <StatCard
          title="평균 SEO"
          value={stats.avg_seo_score ?? '-'}
          subtitle={stats.avg_seo_score !== null ? (stats.avg_seo_score >= 80 ? '우수' : stats.avg_seo_score >= 60 ? '보통' : '개선 필요') : ''}
          icon="📊"
        />
      </div>

      {/* 카테고리별 분포 & 최근 AI 초안 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* 카테고리별 분포 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">📁 카테고리별 분포</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.posts_by_category.length === 0 ? (
              <p className="text-slate-500 text-center py-4">카테고리 데이터가 없습니다.</p>
            ) : (
              <div className="space-y-3">
                {stats.posts_by_category.slice(0, 5).map((cat) => (
                  <div key={cat.category_id} className="flex items-center justify-between">
                    <span className="text-slate-700">{cat.category_name}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{
                            width: `${Math.min((cat.count / stats.total_posts) * 100, 100)}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm text-slate-500 w-8 text-right">{cat.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 최근 AI 초안 */}
        <RecentAIDrafts
          drafts={stats.recent_ai_drafts}
          onPublish={handlePublish}
          isLoading={isPublishing}
        />
      </div>

      {/* 일별 발행 추이 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">📈 최근 7일 발행 추이</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.posts_by_day.length === 0 ? (
            <p className="text-slate-500 text-center py-8">최근 7일간 발행된 글이 없습니다.</p>
          ) : (
            <div className="flex items-end justify-between h-40 gap-2">
              {stats.posts_by_day.map((day) => {
                const total = day.ai_count + day.manual_count
                const maxTotal = Math.max(...stats.posts_by_day.map((d) => d.ai_count + d.manual_count), 1)
                const height = (total / maxTotal) * 100

                return (
                  <div key={day.date} className="flex-1 flex flex-col items-center">
                    <div className="w-full flex flex-col items-center" style={{ height: '120px' }}>
                      <div
                        className="w-full max-w-[40px] rounded-t flex flex-col justify-end overflow-hidden"
                        style={{ height: `${height}%`, minHeight: total > 0 ? '8px' : '0' }}
                      >
                        {day.ai_count > 0 && (
                          <div
                            className="bg-purple-500 w-full"
                            style={{ height: `${(day.ai_count / total) * 100}%` }}
                            title={`AI: ${day.ai_count}`}
                          />
                        )}
                        {day.manual_count > 0 && (
                          <div
                            className="bg-blue-500 w-full"
                            style={{ height: `${(day.manual_count / total) * 100}%` }}
                            title={`수동: ${day.manual_count}`}
                          />
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-slate-500 mt-2">
                      {new Date(day.date).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' })}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
          <div className="flex justify-center gap-6 mt-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded" />
              <span className="text-slate-600">AI 생성</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded" />
              <span className="text-slate-600">수동 작성</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
