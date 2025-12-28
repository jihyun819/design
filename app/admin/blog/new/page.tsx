'use client'

import { Suspense, lazy } from 'react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { Textarea } from '@/components/ui-base/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui-base/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import { useSEOChecker } from '@/hooks/useSEOChecker'
import SEOCheckerDisplay from '@/components/blog/SEOCheckerDisplay'
import { useBlogCategories, useBlogPostForm } from '@/hooks/admin/blog'

// React.lazy로 코드 스플리팅 (next/dynamic의 webpack 청크 이슈 방지)
// @see https://github.com/vercel/next.js/issues/61995
const MDEditor = lazy(() => import('@uiw/react-md-editor'))

export default function AdminBlogNewPage() {
  const { categories, isLoading: categoriesLoading } = useBlogCategories()
  const { formData, isSaving, updateField, updateTitle, handleSubmit, navigateToList } = useBlogPostForm()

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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">새 블로그 글 작성</h2>
        <p className="text-slate-600">SEO 최적화된 블로그 글을 작성합니다</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* 좌측: 에디터 폼 (3/4) */}
        <div className="xl:col-span-3">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 기본 정보 */}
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
                    onChange={(e) => updateTitle(e.target.value)}
                    placeholder="예: 2025년 신년 운세 총정리"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="slug">Slug (URL) *</Label>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) => updateField('slug', e.target.value)}
                    placeholder="2025-new-year-fortune"
                    required
                  />
                  <p className="text-xs text-slate-500">/blog/{formData.slug || 'slug'}</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="category">카테고리</Label>
                    <Select
                      value={formData.category_id}
                      onValueChange={(value) => updateField('category_id', value ?? '')}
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
                      onValueChange={(value) => updateField('is_published', value === 'published')}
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
                    onChange={(e) => updateField('excerpt', e.target.value)}
                    placeholder="블로그 글의 짧은 요약"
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
                  <p className="font-semibold text-blue-800 mb-2">가독성 좋은 글 작성 팁</p>
                  <div className="text-blue-700 space-y-1">
                    <p>- <code className="bg-blue-100 px-1 rounded">## 제목</code> : 섹션 구분 (배경 + 좌측 골드바)</p>
                    <p>- <code className="bg-blue-100 px-1 rounded">### 소제목</code> : 하위 섹션 (점선 밑줄)</p>
                    <p>- <strong>문단 사이에 빈 줄 2개</strong> 넣으면 여백이 충분해집니다</p>
                    <p>- <code className="bg-blue-100 px-1 rounded">**강조**</code> : 형광펜 효과</p>
                    <p>- <code className="bg-blue-100 px-1 rounded">&gt; 인용문</code> : 큰따옴표 장식</p>
                  </div>
                </div>

                <div data-color-mode="light">
                  <Suspense fallback={<div className="h-[400px] flex items-center justify-center bg-slate-50 rounded-lg border"><div className="animate-pulse text-slate-400">에디터 로딩 중...</div></div>}>
                    <MDEditor
                      value={formData.content}
                      onChange={(value) => updateField('content', value || '')}
                      height={400}
                      preview="live"
                    />
                  </Suspense>
                </div>
              </CardContent>
            </Card>

            {/* SEO 설정 */}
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
                    onChange={(e) => updateField('seo_title', e.target.value)}
                    placeholder="검색 엔진에 표시될 제목"
                  />
                  <p className="text-xs text-slate-500">권장: 50-60자</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="seo_description">SEO 설명</Label>
                  <Textarea
                    id="seo_description"
                    value={formData.seo_description}
                    onChange={(e) => updateField('seo_description', e.target.value)}
                    placeholder="검색 엔진에 표시될 설명"
                    rows={3}
                  />
                  <p className="text-xs text-slate-500">권장: 150-160자</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="seo_keywords">SEO 키워드 (쉼표로 구분)</Label>
                  <Input
                    id="seo_keywords"
                    value={formData.seo_keywords?.join(', ') || ''}
                    onChange={(e) =>
                      updateField(
                        'seo_keywords',
                        e.target.value.split(',').map((k) => k.trim()).filter(Boolean)
                      )
                    }
                    placeholder="사주, 운세, 2025년"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="og_image">OG 이미지 URL</Label>
                  <Input
                    id="og_image"
                    value={formData.og_image_url}
                    onChange={(e) => updateField('og_image_url', e.target.value)}
                    placeholder="https://example.com/og-image.jpg"
                  />
                  <p className="text-xs text-slate-500">SNS 공유 시 표시될 이미지 (1200x630 권장)</p>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={navigateToList}>
                취소
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? '저장 중...' : '저장'}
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