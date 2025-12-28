import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient()

    // 1. 모든 카테고리 조회
    const { data: categories, error: categoriesError } = await supabase
      .from('blog_categories')
      .select('id, name, slug, description')
      .order('name', { ascending: true })

    if (categoriesError) {
      console.error('Categories query error:', categoriesError)
      return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 })
    }

    // 2. 발행된 글만 가져와서 카테고리별 카운트 계산
    const { data: publishedPosts, error: postsError } = await supabase
      .from('blog_posts')
      .select('category_id')
      .eq('is_published', true)

    if (postsError) {
      console.error('Posts query error:', postsError)
      return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 })
    }

    // 3. 카테고리별 발행된 글 개수 계산
    const postCountMap = new Map<string, number>()
    publishedPosts?.forEach((post) => {
      if (post.category_id) {
        postCountMap.set(post.category_id, (postCountMap.get(post.category_id) || 0) + 1)
      }
    })

    // 4. 카테고리에 post_count 추가
    const formattedCategories = categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      post_count: postCountMap.get(category.id) || 0,
    }))

    return NextResponse.json({
      success: true,
      categories: formattedCategories,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
