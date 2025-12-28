'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui-base/select'
import { Input } from '@/components/ui-base/input'
import { BlogSource, BlogCategory } from '@/types/blog'

interface BlogListFiltersProps {
  source: BlogSource | 'all'
  status: 'all' | 'published' | 'draft'
  search: string
  categories: BlogCategory[]
  categoryId: string
  onSourceChange: (value: BlogSource | 'all') => void
  onStatusChange: (value: 'all' | 'published' | 'draft') => void
  onSearchChange: (value: string) => void
  onCategoryChange: (value: string) => void
}

export function BlogListFilters({
  source,
  status,
  search,
  categories,
  categoryId,
  onSourceChange,
  onStatusChange,
  onSearchChange,
  onCategoryChange,
}: BlogListFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3 items-center">
      {/* 소스 필터 */}
      <Select value={source} onValueChange={(v) => onSourceChange(v as BlogSource | 'all')}>
        <SelectTrigger className="w-[130px]">
          <SelectValue placeholder="소스" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">전체</SelectItem>
          <SelectItem value="ai">🤖 AI 생성</SelectItem>
          <SelectItem value="manual">✏️ 수동</SelectItem>
        </SelectContent>
      </Select>

      {/* 상태 필터 */}
      <Select value={status} onValueChange={(v) => onStatusChange(v as 'all' | 'published' | 'draft')}>
        <SelectTrigger className="w-[120px]">
          <SelectValue placeholder="상태" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">전체</SelectItem>
          <SelectItem value="published">발행</SelectItem>
          <SelectItem value="draft">초안</SelectItem>
        </SelectContent>
      </Select>

      {/* 카테고리 필터 */}
      <Select value={categoryId || 'all'} onValueChange={(v) => onCategoryChange(v === 'all' || v === null ? '' : v)}>
        <SelectTrigger className="w-[150px]">
          <SelectValue placeholder="카테고리" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">모든 카테고리</SelectItem>
          {categories.map((cat) => (
            <SelectItem key={cat.id} value={cat.id}>
              {cat.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* 검색 */}
      <Input
        placeholder="제목 검색..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-[200px]"
      />
    </div>
  )
}
