'use client'

import { useState, useEffect, Suspense, lazy } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { Textarea } from '@/components/ui-base/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui-base/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import { BlogPostInput, BlogCategory } from '@/types/blog'
import { adminApi } from '@/lib/api-client'
import { toast } from 'sonner'
import { useSEOChecker } from '@/hooks/useSEOChecker'
import SEOCheckerDisplay from '@/components/blog/SEOCheckerDisplay'

// React.lazy로 코드 스플리팅 (next/dynamic의 webpack 청크 이슈 방지)
// @see https://github.com/vercel/next.js/issues/61995
const MDEditor = lazy(() => import('@uiw/react-md-editor'))

interface FormData extends BlogPostInput {
  seo_keywords?: string[]
}

export default function AdminBlogEditPage() {
  const router = useRouter()
  const params = useParams()
  const postId = params.id as string

  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [categories, setCategories] = useState<BlogCategory[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [originalSlug, setOriginalSlug] = useState('')
  const [isPublished, setIsPublished] = useState(false)

  const [formData, setFormData] = useState<FormData>({
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    category_id: '',
    is_published: false,
    seo_title: '',
    seo_description: '',
    seo_keywords: [],
    og_image_url: '',
  })

  // SEO 체커 - 실시간 분석
  const seoResult = useSEOChecker({
    title: formData.title || '',
    seoTitle: formData.seo_title || '',
    seoDescription: formData.seo_description || '',
    content: formData.content || '',
    excerpt: formData.excerpt || '',
    ogImageUrl: formData.og_image_url || '',
    keywords: formData.seo_keywords || [],
  })

  // 카테고리 동적 로드
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/blog/categories')
        if (response.ok) {
          const data = await response.json()
          setCategories(data.categories || [])
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error)
      } finally {
        setCategoriesLoading(false)
      }
    }

    fetchCategories()
  }, [])

  useEffect(() => {
    fetchPost()
  }, [postId])

  const fetchPost = async () => {
    try {
      const response = await adminApi.get(`/api/admin/blog/${postId}`)
      if (!response.ok) throw new Error('Failed to fetch')
      const post = await response.json()
      setFormData({
        title: post.title,
        slug: post.slug,
        content: post.content,
        excerpt: post.excerpt || '',
        category_id: post.category_id || '',
        is_published: post.is_published || false,
        seo_title: post.seo_title || '',
        seo_description: post.seo_description || '',
        seo_keywords: [],
        og_image_url: post.og_image_url || '',
      })
      setOriginalSlug(post.slug)
      setIsPublished(post.is_published || false)
    } catch (error) {
      console.error('Failed to fetch blog post:', error)
      toast.error('블로그 글을 불러오는데 실패했습니다.')
      router.push('/admin/blog')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const response = await adminApi.put(`/api/admin/blog/${postId}`, {
        title: formData.title,
        slug: formData.slug,
        content: formData.content,
        excerpt: formData.excerpt,
        category_id: formData.category_id || null,
        seo_title: formData.seo_title,
        seo_description: formData.seo_description,
        og_image_url: formData.og_image_url,
        is_published: formData.is_published,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update blog post')
      }

      toast.success('블로그 글이 수정되었습니다')
      router.push('/admin/blog')
    } catch (error) {
      console.error('Failed to update blog post:', error)
      toast.error(error instanceof Error ? error.message : '블로그 글 수정에 실패했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-500">로딩 중...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">블로그 글 수정</h2>
        <p className="text-slate-600">SEO 최적화된 블로그 글을 수정합니다</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* 좌측: 에디터 폼 (3/4) */}
        <div className="xl:col-span-3">
          <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>기본 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">제목 *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug (URL) *</Label>
              <Input
                id="slug"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                required
                disabled={isPublished && formData.slug === originalSlug}
              />
              {isPublished && formData.slug === originalSlug && (
                <p className="text-xs text-slate-600">발행된 글의 URL은 변경할 수 없습니다 (SEO 보호)</p>
              )}
              <p className="text-xs text-slate-500">/blog/{formData.slug || 'slug'}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category">카테고리</Label>
                <Select
                  value={formData.category_id}
                  onValueChange={(value) => setFormData({ ...formData, category_id: value ?? '' })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={categoriesLoading ? '로딩 중...' : '선택하세요'} />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                    {categories.length === 0 && !categoriesLoading && (
                      <SelectItem value="" disabled>
                        카테고리가 없습니다
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">상태</Label>
                <Select
                  value={formData.is_published ? 'published' : 'draft'}
                  onValueChange={(value) =>
                    setFormData({ ...formData, is_published: value === 'published' })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">초안</SelectItem>
                    <SelectItem value="published">발행</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="excerpt">요약</Label>
              <Textarea
                id="excerpt"
                value={formData.excerpt}
                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                rows={2}
              />
            </div>
          </CardContent>
        </Card>

        {/* 내용 에디터 - MDEditor 사용 */}
        <Card>
          <CardHeader>
            <CardTitle>내용 (Markdown)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 마크다운 작성 가이드 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
              <p className="font-semibold text-blue-800 mb-2">📝 가독성 좋은 글 작성 팁</p>
              <div className="text-blue-700 space-y-1">
                <p>• <code className="bg-blue-100 px-1 rounded">## 제목</code> → 섹션 구분 (배경 + 좌측 골드바)</p>
                <p>• <code className="bg-blue-100 px-1 rounded">### 소제목</code> → 하위 섹션 (점선 밑줄)</p>
                <p>• <strong>문단 사이에 빈 줄 2개</strong> 넣으면 여백이 충분해집니다</p>
                <p>• <code className="bg-blue-100 px-1 rounded">**강조**</code> → 형광펜 효과</p>
                <p>• <code className="bg-blue-100 px-1 rounded">&gt; 인용문</code> → 큰따옴표 장식</p>
              </div>
            </div>

            <div data-color-mode="light">
              <Suspense fallback={<div className="h-[400px] flex items-center justify-center bg-slate-50 rounded-lg border"><div className="animate-pulse text-slate-400">에디터 로딩 중...</div></div>}>
                <MDEditor
                  value={formData.content}
                  onChange={(value) => setFormData({ ...formData, content: value || '' })}
                  height={400}
                  preview="live"
                />
              </Suspense>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>SEO 설정</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="seo_title">SEO 제목</Label>
              <Input
                id="seo_title"
                value={formData.seo_title}
                onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="seo_description">SEO 설명</Label>
              <Textarea
                id="seo_description"
                value={formData.seo_description}
                onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="seo_keywords">SEO 키워드</Label>
              <Input
                id="seo_keywords"
                value={formData.seo_keywords?.join(', ') || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    seo_keywords: e.target.value.split(',').map((k) => k.trim()),
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="og_image">OG 이미지 URL</Label>
              <Input
                id="og_image"
                value={formData.og_image_url}
                onChange={(e) => setFormData({ ...formData, og_image_url: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => router.push('/admin/blog')}>
                취소
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? '저장 중...' : '수정'}
              </Button>
            </div>
          </form>
        </div>

        {/* 우측: SEO 체커 (1/4, 고정 위치) */}
        <div className="xl:col-span-1">
          <div className="sticky top-6">
            {seoResult && <SEOCheckerDisplay result={seoResult} />}
          </div>
        </div>
      </div>
    </div>
  )
}
