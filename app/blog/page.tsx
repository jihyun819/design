import { Metadata } from 'next'
import { BookOpen, Sparkles, ChevronLeft, ChevronRight, Star, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { BlogPost } from '@/types/blog'
import { PageHeader } from '@/components/layout/PageHeader'

// Simplified category type for the blog list page
interface SimpleBlogCategory {
  id: string
  name: string
  slug: string
  description?: string | null
}

import { createServerSupabaseClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: '블로그 | 럭키베리 - 사주 운세 풀이',
  description: '사주, 운세, 명리학에 대한 다양한 정보와 팁을 제공합니다.',
  openGraph: {
    title: '블로그 | 럭키베리',
    description: '사주, 운세, 명리학에 대한 다양한 정보와 팁을 제공합니다.',
  },
}

export const revalidate = 60 // ISR: 60초마다 재검증

async function getBlogPosts(page: number = 1, categoryId?: string) {
  try {
    const supabase = await createServerSupabaseClient()
    const limit = 12
    const offset = (page - 1) * limit

    let query = supabase
      .from('blog_posts')
      .select('*, category:blog_categories(*)', { count: 'exact' })
      .eq('is_published', true)
      .order('published_at', { ascending: false })

    if (categoryId) {
      query = query.eq('category_id', categoryId)
    }

    query = query.range(offset, offset + limit - 1)

    const { data: posts, error, count } = await query

    if (error) {
      console.error('Failed to fetch blog posts:', error)
      return { posts: [], total: 0, page: 1, limit: 12, has_more: false }
    }

    return {
      posts: posts || [],
      total: count || 0,
      page,
      limit,
      has_more: (count || 0) > offset + limit,
    }
  } catch (error) {
    console.error('Failed to fetch blog posts:', error)
    return { posts: [], total: 0, page: 1, limit: 12, has_more: false }
  }
}

async function getCategories() {
  try {
    const supabase = await createServerSupabaseClient()

    const { data: categories, error } = await supabase
      .from('blog_categories')
      .select('id, name, slug, description')
      .order('name', { ascending: true })

    if (error) {
      console.error('Failed to fetch categories:', error)
      return []
    }

    return categories || []
  } catch (error) {
    console.error('Failed to fetch categories:', error)
    return []
  }
}

function formatDate(dateString: string | null): string {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string }>
}) {
  const params = await searchParams
  const page = parseInt(params.page || '1')
  const categoryId = params.category

  const [blogData, categories] = await Promise.all([
    getBlogPosts(page, categoryId),
    getCategories(),
  ])

  return (
    <div className="min-h-screen bg-[#000000] flex justify-center">
      {/* 모바일 비율 컨테이너 */}
      <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] relative">
        <div className="absolute inset-0 stars-bg opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />

        {/* 헤더 - 로고 + 네비게이션 */}
        <PageHeader />

        {/* Hero Section */}
        <section className="relative py-8 border-b border-[#C5A572]/20">
          <div className="px-4 relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="size-10 rounded-full bg-gradient-to-br from-[#C5A572] to-[#D4B896] flex items-center justify-center">
                <BookOpen className="size-5 text-[#1A1A2E]" />
              </div>
              <div className="inline-flex items-center gap-2 bg-[#1A1A2E] border border-[#C5A572]/30 text-[#C5A572] px-3 py-2 rounded-full text-sm">
                <Sparkles className="size-4" />
                럭키베리 블로그
              </div>
            </div>
            <h1 className="text-2xl font-bold text-[#F5EFE6] mb-3 font-serif-heading">
              운세 이야기
            </h1>
            <p className="text-base text-[#9B9BAB]">
              사주, 운세, 명리학에 대한 다양한 정보와 팁을 제공합니다
            </p>
          </div>
        </section>

        {/* Category Filter */}
        <section className="relative z-10 border-b border-[#C5A572]/10">
          <div className="px-4 py-4">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              <Link href="/blog" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F1A] rounded-full">
                <span className={`inline-flex items-center px-4 py-2.5 min-h-[44px] rounded-full text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${!categoryId ? 'bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#1A1A2E]' : 'bg-[#1A1A2E] border border-[#C5A572]/30 text-[#9B9BAB] hover:text-[#F5EFE6] hover:border-[#C5A572]/50'}`}>
                  전체
                </span>
              </Link>
              {categories.map((category: SimpleBlogCategory) => (
                <Link key={category.id} href={`/blog?category=${category.id}`} className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F1A] rounded-full">
                  <span className={`inline-flex items-center px-4 py-2.5 min-h-[44px] rounded-full text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${categoryId === category.id ? 'bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#1A1A2E]' : 'bg-[#1A1A2E] border border-[#C5A572]/30 text-[#9B9BAB] hover:text-[#F5EFE6] hover:border-[#C5A572]/50'}`}>
                    {category.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Blog Posts Grid */}
        <section className="px-4 py-6 relative z-10">
          {blogData.posts.length === 0 ? (
            <div className="text-center py-16">
              <div className="size-16 mx-auto mb-6 rounded-full bg-[#C5A572]/10 border border-[#C5A572]/30 flex items-center justify-center">
                <BookOpen className="size-8 text-[#C5A572]" />
              </div>
              <p className="text-[#9B9BAB] text-lg">아직 블로그 글이 없습니다.</p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-[#C5A572]/10">
                {blogData.posts.map((post: BlogPost) => (
                  <Link key={post.id} href={`/blog/${post.slug}`} className="block">
                    <article className="py-4 group">
                      <div className="flex gap-4">
                        {/* 썸네일 */}
                        {post.og_image_url && (
                          <div className="flex-shrink-0 size-24 rounded-lg bg-[#1A1A2E] overflow-hidden relative">
                            <Image
                              src={post.og_image_url}
                              alt={post.title}
                              fill
                              sizes="96px"
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}
                        {/* 텍스트 영역 */}
                        <div className="flex-1 min-w-0">
                          {post.category && (
                            <span className="inline-block text-xs text-[#C5A572] mb-1.5">
                              {post.category.name}
                            </span>
                          )}
                          <h3 className="text-[15px] font-semibold text-[#F5EFE6] line-clamp-2 mb-1.5 group-hover:text-[#C5A572] transition-colors leading-snug">
                            {post.title}
                          </h3>
                          <p className="text-[#9B9BAB] text-[13px] line-clamp-2 leading-relaxed">{post.excerpt}</p>
                          <p className="text-[11px] text-[#9B9BAB]/60 mt-2">
                            {formatDate(post.published_at)}
                          </p>
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {(blogData.has_more || page > 1) && (
                <div className="flex justify-center items-center gap-4 mt-8">
                  {page > 1 && (
                    <Link
                      href={`/blog?page=${page - 1}${categoryId ? `&category=${categoryId}` : ''}`}
                      className="flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#1A1A2E] border border-[#C5A572]/30 text-[#9B9BAB] hover:text-[#F5EFE6] hover:border-[#C5A572]/50 transition-all"
                    >
                      <ChevronLeft className="size-4" />
                      이전
                    </Link>
                  )}
                  <span className="px-4 py-2 text-[#C5A572] font-medium">
                    {page} 페이지
                  </span>
                  {blogData.has_more && (
                    <Link
                      href={`/blog?page=${page + 1}${categoryId ? `&category=${categoryId}` : ''}`}
                      className="flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#1A1A2E] border border-[#C5A572]/30 text-[#9B9BAB] hover:text-[#F5EFE6] hover:border-[#C5A572]/50 transition-all"
                    >
                      다음
                      <ChevronRight className="size-4" />
                    </Link>
                  )}
                </div>
              )}
            </>
          )}
        </section>

        {/* CTA Section */}
        <section className="relative py-10 border-t border-[#C5A572]/20">
          <div className="absolute inset-0 bg-gradient-to-r from-[#C5A572]/5 via-[#C5A572]/10 to-[#C5A572]/5" />
          <div className="px-4 text-center relative z-10">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Star className="size-5 text-[#C5A572] fill-[#C5A572]" />
              <Star className="size-5 text-[#C5A572] fill-[#C5A572]" />
              <Star className="size-5 text-[#C5A572] fill-[#C5A572]" />
            </div>
            <h2 className="text-xl font-bold text-[#F5EFE6] mb-3 font-serif-heading">
              나만의 사주 운세를 확인해보세요
            </h2>
            <p className="text-base text-[#9B9BAB] mb-6">
              AI 기반 정밀 사주 분석으로 당신의 운세를 알아보세요
            </p>
            <Link href="/" className="inline-flex items-center gap-2 btn-gold px-6 py-3 rounded-xl font-bold text-base">
              운세 보러 가기
              <ArrowRight className="size-5" />
            </Link>
          </div>
        </section>

        {/* 하단 장식 */}
        <div className="py-6 flex items-center justify-center gap-2 relative z-10">
          <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
          <Star className="size-3 text-[#C5A572]/30" />
          <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
        </div>
      </div>
    </div>
  )
}
