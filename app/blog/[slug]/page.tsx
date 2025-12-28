import { Metadata } from 'next'
import { ArrowLeft, Calendar, Star } from 'lucide-react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { BlogPost } from '@/types/blog'
import ReactMarkdown from 'react-markdown'
import { PageHeader } from '@/components/layout/PageHeader'
import { BlogJsonLd } from '@/components/blog/BlogJsonLd'
import { BlogMetricsTracker, BlogCTASection } from '@/components/blog/BlogMetricsTracker'
import { BlogInArticleAd, BlogBottomAd } from '@/components/ads'
import { createBuildTimeSupabaseClient } from '@/lib/supabase/server'

interface PageProps {
  params: Promise<{ slug: string }>
}

async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/blog/${slug}`, {
    next: { revalidate: 60 }, // ISR: 1분마다 재검증
  })

  if (!res.ok) {
    return null
  }

  return res.json()
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await getBlogPost(slug)

  if (!post) {
    return {
      title: '블로그 글을 찾을 수 없습니다',
    }
  }

  const url = `https://luckberry.kr/blog/${slug}`
  const title = post.seo_title || post.title
  const description = post.seo_description || post.excerpt || ''
  const imageUrl = post.og_image_url || 'https://luckberry.kr/og-default.png'

  return {
    title: title,
    description: description,
    keywords: Array.isArray(post.seo_keywords) ? post.seo_keywords : (typeof post.seo_keywords === 'string' ? post.seo_keywords.split(',').map((k: string) => k.trim()) : undefined),
    authors: [{ name: '럭키베리', url: 'https://luckberry.kr' }],
    openGraph: {
      title: title,
      description: description,
      url: url,
      type: 'article',
      publishedTime: post.published_at || undefined,
      modifiedTime: post.updated_at || undefined,
      authors: ['럭키베리'],
      images: [{
        url: imageUrl,
        width: 1200,
        height: 630,
        alt: title,
      }],
      siteName: '럭키베리',
      locale: 'ko_KR',
    },
    twitter: {
      card: 'summary_large_image',
      title: title,
      description: description,
      images: [imageUrl],
    },
    alternates: {
      canonical: url,
    },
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

// 빌드 시 정적 페이지 생성 (SEO 최적화)
export async function generateStaticParams() {
  const supabase = createBuildTimeSupabaseClient()
  const { data: posts } = await supabase
    .from('blog_posts')
    .select('slug')
    .eq('status', 'published')
    .limit(100) // 최대 100개 페이지 정적 생성

  return posts?.map((post) => ({ slug: post.slug })) || []
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const post = await getBlogPost(slug)

  if (!post) {
    notFound()
  }

  const url = `https://luckberry.kr/blog/${slug}`

  return (
    <>
      {/* JSON-LD 구조화된 데이터 (@graph 패턴) */}
      <BlogJsonLd post={post} url={url} />

      {/* 성과 지표 추적 (클라이언트 컴포넌트) */}
      <BlogMetricsTracker postId={post.id} />

      <div className="min-h-screen bg-[#000000] flex justify-center">
        {/* 모바일 비율 컨테이너 */}
        <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] relative">
          <div className="absolute inset-0 stars-bg opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />

          {/* 헤더 - 로고 + 네비게이션 */}
          <PageHeader />

          {/* 뒤로가기 네비게이션 */}
          <div className="px-4 py-3 border-b border-[#C5A572]/10 relative z-10">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-[#9B9BAB] hover:text-[#C5A572] transition-colors text-sm"
            >
              <ArrowLeft className="size-4" />
              <span>블로그 목록</span>
            </Link>
          </div>

          {/* 글 제목 영역 */}
          <section className="relative border-b border-[#C5A572]/20">
            <div className="px-4 py-5 relative z-10">
              {post.category && (
                <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-[#C5A572]/10 text-[#C5A572] border border-[#C5A572]/30 mb-3">
                  {post.category.name}
                </span>
              )}

              <h1 className="text-xl font-bold text-[#F5EFE6] mb-3 font-serif-heading leading-tight">
                {post.title}
              </h1>

              <div className="flex items-center gap-2 text-[#9B9BAB] text-sm">
                <Calendar className="size-4 text-[#C5A572]" />
                <span>{formatDate(post.published_at)}</span>
              </div>
            </div>
          </section>

          {/* Featured Image */}
          {post.og_image_url && (
            <section className="px-4 py-4 relative z-10">
              <div className="aspect-video bg-[#1A1A2E] rounded-2xl overflow-hidden border border-[#C5A572]/20 relative">
                <Image
                  src={post.og_image_url}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 448px"
                  className="object-cover"
                  priority
                />
              </div>
            </section>
          )}

          {/* Content - 단순화된 구조로 모바일 성능 개선 */}
          <section className="px-4 py-6 relative z-10">
            <div className="bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/20 overflow-hidden shadow-lg shadow-[#C5A572]/5">
              <div className="h-[2px] bg-gradient-to-r from-transparent via-[#C5A572] to-transparent" />
              <div className="p-5 md:p-6 max-w-none blog-content">
                <ReactMarkdown>{post.content}</ReactMarkdown>
              </div>
            </div>

            {/* 본문 하단 광고 (글 읽기 완료 후) */}
            <BlogInArticleAd />
          </section>

          {/* 하단 가로형 광고 */}
          <BlogBottomAd className="relative z-10" />

          {/* CTA Section (클라이언트 컴포넌트 - 클릭 추적 포함) */}
          <BlogCTASection postId={post.id} />

          {/* 하단 장식 */}
          <div className="py-6 flex items-center justify-center gap-2 relative z-10">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
            <Star className="size-3 text-[#C5A572]/30" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
          </div>
        </div>
      </div>
    </>
  )
}
