import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { BlogDashboardStats } from '@/types/blog'

/**
 * GET /api/admin/blog/stats
 * 대시보드용 블로그 통계 조회
 *
 * Query Parameters:
 * - period: '7d' | '30d' | '90d' (default: '7d')
 */
export const GET = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServiceRoleClient()
  const { searchParams } = new URL(request.url)
  const period = searchParams.get('period') || '7d'

  // 기간 계산
  const days = period === '90d' ? 90 : period === '30d' ? 30 : 7
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)
  const startDateStr = startDate.toISOString()

  // 1. 전체 통계
  const { data: allPosts, error: postsError } = await supabase
    .from('blog_posts')
    .select('id, is_published, source, seo_score')

  if (postsError) {
    console.error('Failed to fetch posts:', postsError)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }

  const totalPosts = allPosts?.length || 0
  const publishedPosts = allPosts?.filter(p => p.is_published).length || 0
  const draftPosts = totalPosts - publishedPosts
  const aiPosts = allPosts?.filter(p => p.source === 'ai').length || 0
  const manualPosts = totalPosts - aiPosts

  // 평균 SEO 점수 계산
  const postsWithScore = allPosts?.filter(p => p.seo_score !== null) || []
  const avgSeoScore = postsWithScore.length > 0
    ? Math.round(postsWithScore.reduce((sum, p) => sum + (p.seo_score || 0), 0) / postsWithScore.length)
    : null

  // 2. 카테고리별 분포
  const { data: categoryData, error: categoryError } = await supabase
    .from('blog_posts')
    .select('category_id, category:blog_categories(name)')

  if (categoryError) {
    console.error('Failed to fetch category stats:', categoryError)
  }

  const categoryMap = new Map<string, { name: string; count: number }>()
  categoryData?.forEach(post => {
    const categoryId = post.category_id || 'uncategorized'
    // category could be an array or a single object depending on join result
    const category = Array.isArray(post.category) ? post.category[0] : post.category
    const categoryName = (category as { name: string } | null)?.name || '미분류'
    const existing = categoryMap.get(categoryId)
    if (existing) {
      existing.count++
    } else {
      categoryMap.set(categoryId, { name: categoryName, count: 1 })
    }
  })

  const postsByCategory = Array.from(categoryMap.entries()).map(([id, data]) => ({
    category_id: id,
    category_name: data.name,
    count: data.count,
  })).sort((a, b) => b.count - a.count)

  // 3. 일별 발행 추이
  const { data: dailyData, error: dailyError } = await supabase
    .from('blog_posts')
    .select('created_at, source')
    .gte('created_at', startDateStr)
    .order('created_at', { ascending: true })

  if (dailyError) {
    console.error('Failed to fetch daily stats:', dailyError)
  }

  const dailyMap = new Map<string, { ai_count: number; manual_count: number }>()
  dailyData?.forEach(post => {
    const date = new Date(post.created_at!).toISOString().split('T')[0]
    const existing = dailyMap.get(date) || { ai_count: 0, manual_count: 0 }
    if (post.source === 'ai') {
      existing.ai_count++
    } else {
      existing.manual_count++
    }
    dailyMap.set(date, existing)
  })

  const postsByDay = Array.from(dailyMap.entries()).map(([date, data]) => ({
    date,
    ...data,
  }))

  // 4. 최근 AI 초안 5개
  const { data: recentDrafts, error: draftsError } = await supabase
    .from('blog_posts')
    .select('*, category:blog_categories(*)')
    .eq('source', 'ai')
    .eq('is_published', false)
    .order('created_at', { ascending: false })
    .limit(5)

  if (draftsError) {
    console.error('Failed to fetch recent drafts:', draftsError)
  }

  const stats: BlogDashboardStats = {
    total_posts: totalPosts,
    published_posts: publishedPosts,
    draft_posts: draftPosts,
    ai_posts: aiPosts,
    manual_posts: manualPosts,
    avg_seo_score: avgSeoScore,
    posts_by_category: postsByCategory,
    posts_by_day: postsByDay,
    recent_ai_drafts: recentDrafts || [],
  }

  return NextResponse.json(stats)
})
