import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { BlogPostInput } from '@/types/blog'

interface RouteParams {
  params: Promise<{ id: string }>
}

/**
 * GET /api/admin/blog/[id]
 * 관리자용 블로그 상세 조회
 */
export const GET = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { id } = await routeParams.params
  const supabase = await createServiceRoleClient()

  const { data: post, error } = await supabase
    .from('blog_posts')
    .select('*, category:blog_categories(*)')
    .eq('id', id)
    .single()

  if (error || !post) {
    console.error('Blog post not found:', error)
    return NextResponse.json(
      { error: 'Blog post not found' },
      { status: 404 }
    )
  }

  return NextResponse.json(post)
})

/**
 * PUT /api/admin/blog/[id]
 * 블로그 수정
 */
export const PUT = withAdminAuth<RouteParams>(async (request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { id } = await routeParams.params
  const supabase = await createServiceRoleClient()
  const body: BlogPostInput = await request.json()

  // 필수 필드 검증
  if (!body.title || !body.slug || !body.content) {
    return NextResponse.json(
      { error: 'Missing required fields: title, slug, content' },
      { status: 400 }
    )
  }

  // Slug 중복 체크 (본인 제외)
  const { data: existing } = await supabase
    .from('blog_posts')
    .select('id')
    .eq('slug', body.slug)
    .neq('id', id)
    .single()

  if (existing) {
    return NextResponse.json(
      { error: 'Slug already exists. Please use a different slug.' },
      { status: 409 }
    )
  }

  // 기존 포스트 조회
  const { data: currentPost } = await supabase
    .from('blog_posts')
    .select('is_published, published_at')
    .eq('id', id)
    .single()

  if (!currentPost) {
    return NextResponse.json(
      { error: 'Blog post not found' },
      { status: 404 }
    )
  }

  // 발행 상태 처리
  let publishedAt = currentPost.published_at
  if (body.is_published && !currentPost.is_published) {
    // 초안 -> 발행: 발행 일시 설정
    publishedAt = new Date().toISOString()
  } else if (!body.is_published && currentPost.is_published) {
    // 발행 -> 초안: 발행 일시 제거
    publishedAt = null
  }

  // 블로그 수정
  const updateData = {
    title: body.title,
    slug: body.slug,
    content: body.content,
    excerpt: body.excerpt,
    category_id: body.category_id,
    seo_title: body.seo_title,
    seo_description: body.seo_description,
    og_image_url: body.og_image_url,
    is_published: body.is_published || false,
    published_at: publishedAt,
    updated_at: new Date().toISOString(),
  }

  const { data: post, error } = await supabase
    .from('blog_posts')
    .update(updateData)
    .eq('id', id)
    .select('*, category:blog_categories(*)')
    .single()

  if (error) {
    console.error('Failed to update blog post:', error)
    return NextResponse.json(
      { error: 'Failed to update blog post' },
      { status: 500 }
    )
  }

  return NextResponse.json(post)
})

/**
 * DELETE /api/admin/blog/[id]
 * 블로그 삭제
 */
export const DELETE = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { id } = await routeParams.params
  const supabase = await createServiceRoleClient()

  const { error } = await supabase.from('blog_posts').delete().eq('id', id)

  if (error) {
    console.error('Failed to delete blog post:', error)
    return NextResponse.json(
      { error: 'Failed to delete blog post' },
      { status: 500 }
    )
  }

  return NextResponse.json({ success: true })
})
