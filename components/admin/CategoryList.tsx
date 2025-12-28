/**
 * CategoryList Component
 *
 * 상품 목록 및 CRUD 관리
 *
 * SOLID 원칙:
 * - S: 상품 목록 표시 및 CRUD 조율만 담당
 * - O: 새로운 액션 추가 시 기존 코드 수정 최소화
 * - D: adminApi 추상화 활용
 */

'use client'

import { useState } from 'react'
import { Plus, Star, MoreVertical, Pencil, Trash2 } from 'lucide-react'
import { ProductCategory, ProductCategoryFormData } from '@/types/admin'
import { Button } from '@/components/ui-base/button'
import { Badge } from '@/components/ui-base/badge'
// Note: Button is still used for "새 상품" button (line 198)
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
import { Switch } from '@/components/ui-base/switch'

import { CategoryForm } from './CategoryForm'
import { CategoryDeleteDialog } from './CategoryDeleteDialog'
import { adminApi } from '@/lib/api-client'
import { toast } from 'sonner'

// 가격 포맷팅 함수
function formatPrice(price: number): string {
  return new Intl.NumberFormat('ko-KR').format(price) + '원'
}

interface CategoryListProps {
  initialCategories: ProductCategory[]
}

export function CategoryList({ initialCategories }: CategoryListProps) {
  // 상태 관리
  const [categories, setCategories] = useState<ProductCategory[]>(initialCategories)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
  const [editingCategory, setEditingCategory] = useState<ProductCategory | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  // === CRUD 핸들러 ===

  // 1. CREATE
  const handleCreate = () => {
    setFormMode('create')
    setEditingCategory(null)
    setIsFormOpen(true)
  }

  // 2. UPDATE (폼 열기)
  const handleEdit = (category: ProductCategory) => {
    setFormMode('edit')
    setEditingCategory(category)
    setIsFormOpen(true)
  }

  // 3. DELETE (다이얼로그 열기)
  const handleDeleteClick = (categoryId: string) => {
    setDeletingCategoryId(categoryId)
    setDeleteDialogOpen(true)
  }

  // 4. TOGGLE ACTIVE
  const handleToggleActive = async (categoryId: string, currentActive: boolean) => {
    try {
      setTogglingId(categoryId)

      const response = await adminApi.put(`/api/admin/categories/${categoryId}`, {
        is_active: !currentActive,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update category')
      }

      // 성공: 로컬 상태 업데이트
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === categoryId ? { ...cat, is_active: !currentActive } : cat
        )
      )

      toast.success(`상품이 ${!currentActive ? '활성화' : '비활성화'}되었습니다.`)
    } catch (error) {
      console.error('Toggle active error:', error)
      toast.error(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.')
    } finally {
      setTogglingId(null)
    }
  }

  // === 폼 제출 핸들러 ===

  const handleFormSubmit = async (data: ProductCategoryFormData) => {
    try {
      setIsSubmitting(true)

      if (formMode === 'create') {
        // CREATE
        const response = await adminApi.post('/api/admin/categories', data)
        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Failed to create category')
        }

        // 성공: 목록에 추가
        setCategories((prev) => [...prev, result.category].sort((a, b) => a.display_order - b.display_order))

        toast.success(`"${data.name}" 상품이 추가되었습니다.`)
      } else if (formMode === 'edit' && editingCategory) {
        // UPDATE
        const response = await adminApi.put(`/api/admin/categories/${editingCategory.id}`, data)
        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Failed to update category')
        }

        // 성공: 목록 업데이트
        setCategories((prev) =>
          prev.map((cat) => (cat.id === editingCategory.id ? result.category : cat))
            .sort((a, b) => a.display_order - b.display_order)
        )

        toast.success(`"${data.name}" 상품이 수정되었습니다.`)
      }

      // 폼 닫기
      setIsFormOpen(false)
      setEditingCategory(null)
    } catch (error) {
      console.error('Form submit error:', error)
      const message = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  // === 삭제 확인 핸들러 ===

  const handleDeleteConfirm = async () => {
    if (!deletingCategoryId) return

    try {
      const response = await adminApi.delete(`/api/admin/categories/${deletingCategoryId}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete category')
      }

      // 성공: 목록에서 제거
      setCategories((prev) => prev.filter((cat) => cat.id !== deletingCategoryId))

      toast.success('상품이 삭제되었습니다.')

      setDeleteDialogOpen(false)
      setDeletingCategoryId(null)
    } catch (error) {
      console.error('Delete error:', error)
      toast.error(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.')
    }
  }

  const deletingCategory = categories.find((cat) => cat.id === deletingCategoryId)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">상품 관리</h2>
          <p className="text-sm text-slate-600">상품 및 가격을 관리합니다</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 size-4" />
          새 상품
        </Button>
      </div>

      {/* Table */}
      {categories.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-12 text-center">
          <p className="text-slate-500">등록된 상품이 없습니다.</p>
          <p className="text-sm text-slate-400 mt-1">
            &quot;새 상품&quot; 버튼을 클릭하여 추가하세요.
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">아이콘</TableHead>
                <TableHead>상품명</TableHead>
                <TableHead className="w-36">가격</TableHead>
                <TableHead className="w-20 text-center">순서</TableHead>
                <TableHead className="w-20 text-center">상태</TableHead>
                <TableHead className="w-20 text-center">관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  {/* 아이콘 */}
                  <TableCell>
                    {category.icon_url ? (
                      <span className="text-2xl">{category.icon_url}</span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </TableCell>

                  {/* 상품명 */}
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-slate-900">{category.name}</p>
                          {category.is_featured && (
                            <Badge variant="secondary" className="bg-violet-100 text-violet-700 text-xs">
                              <Star className="size-3 mr-1 fill-current" />
                              메인
                            </Badge>
                          )}
                        </div>
                        {category.description && (
                          <p className="text-sm text-slate-500 line-clamp-1">{category.description}</p>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  {/* 가격 */}
                  <TableCell>
                    <div className="text-sm">
                      {category.discount_price ? (
                        <>
                          <p className="text-slate-400 line-through">{formatPrice(category.price)}</p>
                          <p className="font-medium text-violet-600">{formatPrice(category.discount_price)}</p>
                        </>
                      ) : (
                        <p className="font-medium text-slate-900">{formatPrice(category.price)}</p>
                      )}
                    </div>
                  </TableCell>

                  {/* 순서 */}
                  <TableCell className="text-center">
                    <span className="text-sm text-slate-600">{category.display_order}</span>
                  </TableCell>

                  {/* 활성 상태 */}
                  <TableCell className="text-center">
                    <Switch
                      checked={category.is_active}
                      onCheckedChange={() => handleToggleActive(category.id, category.is_active)}
                      disabled={togglingId === category.id}
                    />
                  </TableCell>

                  {/* 액션 - 더보기 메뉴 */}
                  <TableCell className="text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex items-center justify-center size-8 p-0 rounded-md hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-200">
                        <MoreVertical className="size-5 text-slate-600" />
                        <span className="sr-only">메뉴 열기</span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-32">
                        <DropdownMenuItem onClick={() => handleEdit(category)}>
                          <Pencil className="mr-2 size-4" />
                          수정
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteClick(category.id)}
                          className="text-red-600 focus:text-red-600 focus:bg-red-50"
                        >
                          <Trash2 className="mr-2 size-4" />
                          삭제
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
      <CategoryForm
        isOpen={isFormOpen}
        mode={formMode}
        category={editingCategory}
        isSubmitting={isSubmitting}
        onSubmit={handleFormSubmit}
        onCancel={() => {
          setIsFormOpen(false)
          setEditingCategory(null)
        }}
      />

      {/* 삭제 확인 다이얼로그 */}
      <CategoryDeleteDialog
        isOpen={deleteDialogOpen}
        categoryName={deletingCategory?.name || ''}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteDialogOpen(false)
          setDeletingCategoryId(null)
        }}
      />
    </div>
  )
}
