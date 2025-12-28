'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui-base/button'
import { Badge } from '@/components/ui-base/badge'
import { Checkbox } from '@/components/ui-base/checkbox'
import { BlogPost, BlogCategory, BlogSource, BlogBulkActionType } from '@/types/blog'
import { adminApi } from '@/lib/api-client'
import { SourceBadge, BlogListFilters, BulkActionBar } from '@/components/admin/blog/list'

export default function AdminBlogPage() {
  const router = useRouter()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [categories, setCategories] = useState<BlogCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isBulkLoading, setIsBulkLoading] = useState(false)

  // 필터 상태
  const [source, setSource] = useState<BlogSource | 'all'>('all')
  const [status, setStatus] = useState<'all' | 'published' | 'draft'>('all')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')

  // 선택 상태
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const fetchPosts = useCallback(async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams()

      if (source !== 'all') params.set('source', source)
      if (status === 'published') params.set('is_published', 'true')
      if (status === 'draft') params.set('is_published', 'false')
      if (categoryId) params.set('category_id', categoryId)
      if (search) params.set('search', search)
      params.set('limit', '50')

      const response = await adminApi.get(`/api/admin/blog?${params.toString()}`)
      if (!response.ok) throw new Error('Failed to fetch')
      const data = await response.json()
      setPosts(data.posts || [])
    } catch (error) {
      console.error('Failed to fetch blog posts:', error)
    } finally {
      setIsLoading(false)
    }
  }, [source, status, categoryId, search])

  const fetchCategories = async () => {
    try {
      const response = await adminApi.get('/api/blog/categories')
      if (!response.ok) throw new Error('Failed to fetch categories')
      const data = await response.json()
      setCategories(data.categories || [])
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    const debounce = setTimeout(fetchPosts, 300)
    return () => clearTimeout(debounce)
  }, [fetchPosts])

  // 전체 선택/해제
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(posts.map((p) => p.id)))
    } else {
      setSelectedIds(new Set())
    }
  }

  // 개별 선택
  const handleSelect = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedIds)
    if (checked) {
      newSelected.add(id)
    } else {
      newSelected.delete(id)
    }
    setSelectedIds(newSelected)
  }

  // 일괄 작업
  const handleBulkAction = async (action: BlogBulkActionType) => {
    if (selectedIds.size === 0) return

    const actionText = action === 'publish' ? '발행' : action === 'unpublish' ? '초안으로 변경' : '삭제'
    if (!confirm(`선택한 ${selectedIds.size}개의 글을 ${actionText}하시겠습니까?`)) return

    try {
      setIsBulkLoading(true)
      const response = await adminApi.post('/api/admin/blog/bulk-action', {
        action,
        post_ids: Array.from(selectedIds),
      })

      if (!response.ok) throw new Error('Bulk action failed')

      const result = await response.json()
      alert(`${result.affected}개의 글이 ${actionText}되었습니다.`)

      setSelectedIds(new Set())
      fetchPosts()
    } catch (error) {
      console.error('Bulk action error:', error)
      alert('일괄 작업에 실패했습니다.')
    } finally {
      setIsBulkLoading(false)
    }
  }

  // 개별 삭제
  const handleDelete = async (id: string) => {
    if (!confirm('블로그 글을 삭제하시겠습니까?')) return

    try {
      const response = await adminApi.delete(`/api/admin/blog/${id}`)
      if (!response.ok) throw new Error('Failed to delete')
      setPosts(posts.filter((post) => post.id !== id))
      selectedIds.delete(id)
      setSelectedIds(new Set(selectedIds))
    } catch (error) {
      console.error('Failed to delete blog post:', error)
      alert('블로그 글 삭제에 실패했습니다.')
    }
  }

  const isAllSelected = posts.length > 0 && selectedIds.size === posts.length

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">블로그 관리</h2>
          <p className="text-slate-600">AI 자동 생성 및 수동 작성 블로그를 관리합니다</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/blog/dashboard">
            <Button variant="outline">📊 대시보드</Button>
          </Link>
          <Link href="/admin/blog/settings">
            <Button variant="outline">⚙️ 설정</Button>
          </Link>
          <Button onClick={() => router.push('/admin/blog/new')}>새 글 작성</Button>
        </div>
      </div>

      {/* 필터 */}
      <BlogListFilters
        source={source}
        status={status}
        search={search}
        categories={categories}
        categoryId={categoryId}
        onSourceChange={setSource}
        onStatusChange={setStatus}
        onSearchChange={setSearch}
        onCategoryChange={setCategoryId}
      />

      {/* 일괄 작업 바 */}
      <BulkActionBar
        selectedCount={selectedIds.size}
        onAction={handleBulkAction}
        isLoading={isBulkLoading}
      />

      {/* 테이블 */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-slate-500">로딩 중...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="flex items-center justify-center h-64 text-slate-500">
          블로그 글이 없습니다.
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="w-10 px-4 py-3 text-left">
                  <Checkbox
                    checked={isAllSelected}
                    onCheckedChange={handleSelectAll}
                  />
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">제목</th>
                <th className="w-24 px-4 py-3 text-left text-sm font-medium text-slate-700">소스</th>
                <th className="w-20 px-4 py-3 text-left text-sm font-medium text-slate-700">상태</th>
                <th className="w-20 px-4 py-3 text-left text-sm font-medium text-slate-700">SEO</th>
                <th className="w-28 px-4 py-3 text-left text-sm font-medium text-slate-700">작성일</th>
                <th className="w-32 px-4 py-3 text-left text-sm font-medium text-slate-700">액션</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Checkbox
                      checked={selectedIds.has(post.id)}
                      onCheckedChange={(checked) => handleSelect(post.id, !!checked)}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-slate-900 line-clamp-1">{post.title}</p>
                      <p className="text-xs text-slate-500">{post.slug}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <SourceBadge source={post.source} />
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={post.is_published ? 'default' : 'secondary'}>
                      {post.is_published ? '발행' : '초안'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {post.seo_score !== null && post.seo_score !== undefined ? (
                      <span
                        className={`text-sm font-medium ${
                          post.seo_score >= 80
                            ? 'text-green-600'
                            : post.seo_score >= 60
                            ? 'text-yellow-600'
                            : 'text-red-600'
                        }`}
                      >
                        {post.seo_score}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {post.created_at ? new Date(post.created_at).toLocaleDateString('ko-KR') : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.push(`/admin/blog/${post.id}/edit`)}
                      >
                        수정
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(post.id)}
                      >
                        삭제
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
