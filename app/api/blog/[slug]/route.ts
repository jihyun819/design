import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

/**
 * GET /api/blog/[slug]
 * 공개된 블로그 상세 조회 (is_published = true만)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const supabase = await createServerSupabaseClient()

    const { data: post, error } = await supabase
      .from('blog_posts')
      .select('*, category:blog_categories(*)')
      .eq('slug', slug)
      .eq('is_published', true)
      .single()

    if (error || !post) {
      console.error('Blog post not found:', error)
      return NextResponse.json(
        { error: 'Blog post not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(post)
  } catch (error) {
    console.error('Blog detail API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
