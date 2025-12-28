/**
 * BrandList Component
 *
 * 브랜드-카테고리 매핑 목록 및 CRUD 관리
 *
 * SOLID 원칙:
 * - S: 브랜드 목록 표시 및 CRUD 조율만 담당
 * - O: 새로운 액션 추가 시 기존 코드 수정 최소화
 * - D: adminApi 추상화 활용
 */

'use client'

import { useState, useMemo } from 'react'
import {
  Plus,
  MoreVertical,
  Pencil,
  Trash2,
  RefreshCw,
  Search,
  Filter,
} from 'lucide-react'
import { BrandCategoryMapping, BrandMappingFormData } from '@/types/brand'
import { GiftCategory, CATEGORY_LABELS } from '@/types/giftshop'
import { Button } from '@/components/ui-base/button'
import { Badge } from '@/components/ui-base/badge'
import { Input } from '@/components/ui-base/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui-base/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui-base/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui-base/select'
import { Switch } from '@/components/ui-base/switch'
import { BrandForm } from './BrandForm'
import { BrandDeleteDialog } from './BrandDeleteDialog'
import { adminApi } from '@/lib/api-client'
import { toast } from 'sonner'

// 카테고리 색상 매핑
const CATEGORY_COLORS: Record<GiftCategory, string> = {
  all: 'bg-slate-100 text-slate-700',
  coffee: 'bg-amber-100 text-amber-700',
  convenience: 'bg-blue-100 text-blue-700',
  chicken: 'bg-orange-100 text-orange-700',
  pizza: 'bg-red-100 text-red-700',
  bakery: 'bg-yellow-100 text-yellow-700',
  icecream: 'bg-cyan-100 text-cyan-700',
  restaurant: 'bg-green-100 text-green-700',
  etc: 'bg-slate-100 text-slate-700',
}

interface BrandListProps {
  initialBrands: BrandCategoryMapping[]
}

export function BrandList({ initialBrands }: BrandListProps) {
  // 상태 관리
  const [brands, setBrands] = useState<BrandCategoryMapping[]>(initialBrands)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
  const [editingBrand, setEditingBrand] = useState<BrandCategoryMapping | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingBrandId, setDeletingBrandId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)

  // 필터 상태
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<GiftCategory | 'all'>('all')
  const [showInactive, setShowInactive] = useState(false)

  // 필터링된 브랜드 목록
  const filteredBrands = useMemo(() => {
    return brands.filter((brand) => {
      // 검색 필터
      if (searchQuery && !brand.brand_name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false
      }
      // 카테고리 필터
      if (categoryFilter !== 'all' && brand.category !== categoryFilter) {
        return false
      }
      // 비활성화 필터
      if (!showInactive && !brand.is_active) {
        return false
      }
      return true
    })
  }, [brands, searchQuery, categoryFilter, showInactive])

  // 카테고리별 통계
  const categoryStats = useMemo(() => {
    const stats: Record<string, number> = {}
    brands.forEach((brand) => {
      if (brand.is_active) {
        stats[brand.category] = (stats[brand.category] || 0) + 1
      }
    })
    return stats
  }, [brands])

  // === CRUD 핸들러 ===

  const handleCreate = () => {
    setFormMode('create')
    setEditingBrand(null)
    setIsFormOpen(true)
  }

  const handleEdit = (brand: BrandCategoryMapping) => {
    setFormMode('edit')
    setEditingBrand(brand)
    setIsFormOpen(true)
  }

  const handleDeleteClick = (brandId: string) => {
    setDeletingBrandId(brandId)
    setDeleteDialogOpen(true)
  }

  const handleToggleActive = async (brandId: string, currentActive: boolean) => {
    try {
      setTogglingId(brandId)
      const brand = brands.find((b) => b.id === brandId)
      if (!brand) return

      const response = await adminApi.put(`/api/admin/brands/${brandId}`, {
        brand_name: brand.brand_name,
        brand_code: brand.brand_code,
        category: brand.category,
        is_active: !currentActive,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update brand')
      }

      setBrands((prev) =>
        prev.map((b) =>
          b.id === brandId ? { ...b, is_active: !currentActive } : b
        )
      )

      toast.success(`브랜드가 ${!currentActive ? '활성화' : '비활성화'}되었습니다.`)
    } catch (error) {
      console.error('Toggle active error:', error)
      toast.error(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.')
    } finally {
      setTogglingId(null)
    }
  }

  // 동기화 핸들러
  const handleSync = async () => {
    try {
      setIsSyncing(true)
      toast.info('기프티쇼 브랜드 동기화를 시작합니다...')

      const response = await adminApi.post('/api/admin/brands/sync', {})
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Sync failed')
      }

      toast.success(data.message)

      // 목록 새로고침
      const refreshResponse = await fetch('/api/admin/brands')
      const refreshData = await refreshResponse.json()
      if (refreshData.success) {
        setBrands(refreshData.brands)
      }
    } catch (error) {
      console.error('Sync error:', error)
      toast.error(error instanceof Error ? error.message : '동기화 실패')
    } finally {
      setIsSyncing(false)
    }
  }

  // 폼 제출 핸들러
  const handleFormSubmit = async (data: BrandMappingFormData) => {
    try {
      setIsSubmitting(true)

      if (formMode === 'create') {
        const response = await adminApi.post('/api/admin/brands', data)
        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Failed to create brand')
        }

        setBrands((prev) => [...prev, result.brand].sort((a, b) =>
          a.brand_name.localeCompare(b.brand_name)
        ))
        toast.success(`"${data.brand_name}" 브랜드가 추가되었습니다.`)
      } else if (formMode === 'edit' && editingBrand) {
        const response = await adminApi.put(`/api/admin/brands/${editingBrand.id}`, data)
        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Failed to update brand')
        }

        setBrands((prev) =>
          prev.map((b) => (b.id === editingBrand.id ? result.brand : b))
            .sort((a, b) => a.brand_name.localeCompare(b.brand_name))
        )
        toast.success(`"${data.brand_name}" 브랜드가 수정되었습니다.`)
      }

      setIsFormOpen(false)
      setEditingBrand(null)
    } catch (error) {
      console.error('Form submit error:', error)
      toast.error(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 삭제 확인 핸들러
  const handleDeleteConfirm = async () => {
    if (!deletingBrandId) return

    try {
      const response = await adminApi.delete(`/api/admin/brands/${deletingBrandId}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete brand')
      }

      // soft delete이므로 비활성화 상태로 업데이트
      setBrands((prev) =>
        prev.map((b) => (b.id === deletingBrandId ? { ...b, is_active: false } : b))
      )

      toast.success('브랜드가 비활성화되었습니다.')
      setDeleteDialogOpen(false)
      setDeletingBrandId(null)
    } catch (error) {
      console.error('Delete error:', error)
      toast.error(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.')
    }
  }

  const deletingBrand = brands.find((b) => b.id === deletingBrandId)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">브랜드 매핑 관리</h2>
          <p className="text-sm text-slate-600">
            기프티쇼 브랜드-카테고리 매핑을 관리합니다 (총 {brands.length}개)
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSync} disabled={isSyncing}>
            <RefreshCw className={`mr-2 size-4 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? '동기화 중...' : '브랜드 동기화'}
          </Button>
          <Button onClick={handleCreate}>
            <Plus className="mr-2 size-4" />
            새 브랜드
          </Button>
        </div>
      </div>

      {/* 카테고리 통계 */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
          if (key === 'all') return null
          const count = categoryStats[key] || 0
          return (
            <Badge
              key={key}
              variant="secondary"
              className={`cursor-pointer ${CATEGORY_COLORS[key as GiftCategory]} ${
                categoryFilter === key ? 'ring-2 ring-violet-500' : ''
              }`}
              onClick={() => setCategoryFilter(categoryFilter === key ? 'all' : key as GiftCategory)}
            >
              {label}: {count}
            </Badge>
          )
        })}
      </div>

      {/* 필터 */}
      <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <Input
            placeholder="브랜드명 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          value={categoryFilter}
          onValueChange={(value) => setCategoryFilter(value as GiftCategory | 'all')}
        >
          <SelectTrigger className="w-40">
            <Filter className="mr-2 size-4" />
            <SelectValue placeholder="카테고리" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <Switch
            checked={showInactive}
            onCheckedChange={setShowInactive}
          />
          비활성 표시
        </label>
      </div>

      {/* Table */}
      {filteredBrands.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-12 text-center">
          <p className="text-slate-500">
            {searchQuery || categoryFilter !== 'all'
              ? '검색 결과가 없습니다.'
              : '등록된 브랜드가 없습니다.'}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            {searchQuery || categoryFilter !== 'all'
              ? '필터 조건을 변경해보세요.'
              : '"브랜드 동기화" 버튼을 클릭하여 기프티쇼에서 브랜드를 가져오세요.'}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>브랜드명</TableHead>
                <TableHead className="w-32">카테고리</TableHead>
                <TableHead className="w-32">브랜드 코드</TableHead>
                <TableHead className="w-20 text-center">상태</TableHead>
                <TableHead className="w-20 text-center">관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBrands.map((brand) => (
                <TableRow key={brand.id} className={!brand.is_active ? 'opacity-50' : ''}>
                  {/* 브랜드명 */}
                  <TableCell>
                    <p className="font-medium text-slate-900">{brand.brand_name}</p>
                  </TableCell>

                  {/* 카테고리 */}
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={CATEGORY_COLORS[brand.category]}
                    >
                      {CATEGORY_LABELS[brand.category]}
                    </Badge>
                  </TableCell>

                  {/* 브랜드 코드 */}
                  <TableCell>
                    <span className="text-sm text-slate-500 font-mono">
                      {brand.brand_code || '-'}
                    </span>
                  </TableCell>

                  {/* 활성 상태 */}
                  <TableCell className="text-center">
                    <Switch
                      checked={brand.is_active}
                      onCheckedChange={() => handleToggleActive(brand.id, brand.is_active)}
                      disabled={togglingId === brand.id}
                    />
                  </TableCell>

                  {/* 액션 */}
                  <TableCell className="text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex items-center justify-center size-8 p-0 rounded-md hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-200">
                        <MoreVertical className="size-5 text-slate-600" />
                        <span className="sr-only">메뉴 열기</span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-32">
                        <DropdownMenuItem onClick={() => handleEdit(brand)}>
                          <Pencil className="mr-2 size-4" />
                          수정
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteClick(brand.id)}
                          className="text-red-600 focus:text-red-600 focus:bg-red-50"
                        >
                          <Trash2 className="mr-2 size-4" />
                          비활성화
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* 폼 다이얼로그 */}
      <BrandForm
        isOpen={isFormOpen}
        mode={formMode}
        brand={editingBrand}
        isSubmitting={isSubmitting}
        onSubmit={handleFormSubmit}
        onCancel={() => {
          setIsFormOpen(false)
          setEditingBrand(null)
        }}
      />

      {/* 삭제 확인 다이얼로그 */}
      <BrandDeleteDialog
        isOpen={deleteDialogOpen}
        brandName={deletingBrand?.brand_name || ''}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteDialogOpen(false)
          setDeletingBrandId(null)
        }}
      />
    </div>
  )
}