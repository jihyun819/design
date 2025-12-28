import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { BlogListResponse, BlogFilter } from '@/types/blog'

/**
 * GET /api/blog
 * 공개된 블로그 목록 조회 (is_published = true만)
 *
 * Query Parameters:
 * - category_id: 카테고리 필터
 * - search: 제목/내용 검색
 * - page: 페이지 번호 (default: 1)
 * - limit: 페이지당 개수 (default: 10)
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { searchParams } = new URL(request.url)

    // 필터 파라미터 추출
    const category_id = searchParams.get('category_id')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit

    // 쿼리 빌더
    let query = supabase
      .from('blog_posts')
      .select('*, category:blog_categories(*)', { count: 'exact' })
      .eq('is_published', true)
      .order('published_at', { ascending: false })

    // 카테고리 필터
    if (category_id) {
      query = query.eq('category_id', category_id)
    }

    // 검색 필터
    if (search) {
      query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%`)
    }

    // 페이지네이션
    query = query.range(offset, offset + limit - 1)

    const { data: posts, error, count } = await query

    if (error) {
      console.error('Failed to fetch blog posts:', error)
      return NextResponse.json(
        { error: 'Failed to fetch blog posts' },
        { status: 500 }
      )
    }

    const response: BlogListResponse = {
      posts: posts || [],
      total: count || 0,
      page,
      limit,
      has_more: (count || 0) > offset + limit,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Blog list API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
