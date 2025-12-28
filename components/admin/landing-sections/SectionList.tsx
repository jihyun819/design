/**
 * SectionList Component
 *
 * 랜딩 섹션 목록 컨테이너 - 상품별 관리, 활성화/비활성화 토글 및 순서 변경 기능
 *
 * SOLID 원칙:
 * - S: 섹션 목록 표시 및 상태 변경 조율만 담당
 * - O: 새로운 액션 추가 시 기존 코드 수정 최소화
 * - D: adminApi 추상화 활용
 */

'use client'

import { useState, useMemo } from 'react'
import { SectionCard } from './SectionCard'
import { adminApi } from '@/lib/api-client'
import { toast } from 'sonner'
import { Package, Star, LayoutGrid, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui-base/button'
import { Badge } from '@/components/ui-base/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui-base/select'
import type { LandingSectionRow } from '@/types/landing-sections'

interface ProductOption {
  id: string
  name: string
  is_featured: boolean
}

interface SectionListProps {
  initialSections: LandingSectionRow[]
  products?: ProductOption[]
}

export function SectionList({ initialSections, products = [] }: SectionListProps) {
  // 상태 관리
  const [sections, setSections] = useState<LandingSectionRow[]>(initialSections)
  const [selectedProductId, setSelectedProductId] = useState<string | null>(() => {
    // 기본값: 메인 상품 선택
    const featuredProduct = products.find((p) => p.is_featured)
    return featuredProduct?.id || products[0]?.id || null
  })
  const [togglingKey, setTogglingKey] = useState<string | null>(null)
  const [reorderingKey, setReorderingKey] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // 선택된 상품의 섹션만 필터링
  const filteredSections = useMemo(() => {
    if (!selectedProductId) return sections
    return sections.filter((s) => s.category_id === selectedProductId)
  }, [sections, selectedProductId])

  /**
   * 섹션 활성화/비활성화 토글
   */
  const handleToggleActive = async (sectionKey: string, currentActive: boolean) => {
    try {
      setTogglingKey(sectionKey)

      const response = await adminApi.put(`/api/admin/landing-sections/${sectionKey}`, {
        is_active: !currentActive,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '섹션 상태 변경에 실패했습니다.')
      }

      // 성공: 로컬 상태 업데이트
      setSections((prev) =>
        prev.map((section) =>
          section.section_key === sectionKey
            ? { ...section, is_active: !currentActive }
            : section
        )
      )

      toast.success(
        `"${data.data.section_title}" 섹션이 ${!currentActive ? '활성화' : '비활성화'}되었습니다.`
      )
    } catch (error) {
      console.error('Toggle active error:', error)
      toast.error(
        error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'
      )
    } finally {
      setTogglingKey(null)
    }
  }

  /**
   * 섹션 순서 위로 이동
   */
  const handleMoveUp = async (sectionKey: string) => {
    const currentIndex = filteredSections.findIndex((s) => s.section_key === sectionKey)
    if (currentIndex <= 0) return

    await swapSectionOrder(currentIndex, currentIndex - 1)
  }

  /**
   * 섹션 순서 아래로 이동
   */
  const handleMoveDown = async (sectionKey: string) => {
    const currentIndex = filteredSections.findIndex((s) => s.section_key === sectionKey)
    if (currentIndex < 0 || currentIndex >= filteredSections.length - 1) return

    await swapSectionOrder(currentIndex, currentIndex + 1)
  }

  /**
   * 두 섹션의 순서 교환
   */
  const swapSectionOrder = async (indexA: number, indexB: number) => {
    const sectionA = filteredSections[indexA]
    const sectionB = filteredSections[indexB]

    try {
      setReorderingKey(sectionA.section_key)

      // API 호출: 순서 교환 (POST 메서드, orders 배열 사용)
      const response = await adminApi.post('/api/admin/landing-sections/reorder', {
        orders: [
          { section_key: sectionA.section_key, display_order: sectionB.display_order },
          { section_key: sectionB.section_key, display_order: sectionA.display_order },
        ],
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '순서 변경에 실패했습니다.')
      }

      // 성공: 로컬 상태에서 순서 교환
      setSections((prev) => {
        const newSections = prev.map((section) => {
          if (section.section_key === sectionA.section_key) {
            return { ...section, display_order: sectionB.display_order }
          }
          if (section.section_key === sectionB.section_key) {
            return { ...section, display_order: sectionA.display_order }
          }
          return section
        })
        return newSections.sort((a, b) => a.display_order - b.display_order)
      })

      toast.success('섹션 순서가 변경되었습니다.')
    } catch (error) {
      console.error('Reorder error:', error)
      toast.error(
        error instanceof Error ? error.message : '순서 변경에 실패했습니다.'
      )
    } finally {
      setReorderingKey(null)
    }
  }

  /**
   * 목록 새로고침
   */
  const handleRefresh = async () => {
    try {
      setIsRefreshing(true)

      const response = await adminApi.get('/api/admin/landing-sections')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '목록을 불러오는데 실패했습니다.')
      }

      setSections(data.data)
      toast.success('목록이 새로고침되었습니다.')
    } catch (error) {
      console.error('Refresh error:', error)
      toast.error(
        error instanceof Error ? error.message : '새로고침에 실패했습니다.'
      )
    } finally {
      setIsRefreshing(false)
    }
  }

  // 통계 계산
  const activeCount = filteredSections.filter((s) => s.is_active).length
  const totalCount = filteredSections.length

  // 현재 선택된 상품 정보
  const selectedProduct = products.find((p) => p.id === selectedProductId)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            랜딩 섹션 관리
          </h2>
          <p className="text-sm text-slate-600">
            랜딩 페이지의 섹션을 관리합니다. 활성화/비활성화 및 순서를 조정할 수 있습니다.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw
              className={`size-4 mr-1 ${isRefreshing ? 'animate-spin' : ''}`}
            />
            새로고침
          </Button>
        </div>
      </div>

      {/* Product Selector */}
      {products.length > 0 && (
        <div className="flex items-center gap-4 p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
          <Package className="size-5 text-slate-600" />
          <div className="flex-1">
            <label className="text-sm font-medium text-slate-700 block mb-1">
              상품 선택
            </label>
            <Select
              value={selectedProductId || ''}
              onValueChange={(value) => setSelectedProductId(value)}
            >
              <SelectTrigger className="w-full max-w-xs bg-white border-slate-300 text-slate-900">
                <SelectValue placeholder="상품을 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {products.map((product) => (
                  <SelectItem key={product.id} value={product.id}>
                    <div className="flex items-center gap-2">
                      {product.name}
                      {product.is_featured && (
                        <Badge variant="secondary" className="bg-amber-100 text-amber-700 text-xs">
                          <Star className="size-3 mr-1 fill-current" />
                          메인
                        </Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {selectedProduct && (
            <p className="text-sm text-slate-600">
              선택된 상품의 랜딩 섹션을 편집합니다
            </p>
          )}
        </div>
      )}

      {/* Stats Bar */}
      <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
        <LayoutGrid className="size-5 text-slate-400" />
        <span className="text-sm text-slate-600">
          전체 <strong className="text-slate-900">{totalCount}</strong>개 섹션
        </span>
        <span className="text-slate-300">|</span>
        <span className="text-sm text-slate-600">
          활성 <strong className="text-emerald-600">{activeCount}</strong>개
        </span>
        <span className="text-slate-300">|</span>
        <span className="text-sm text-slate-600">
          비활성 <strong className="text-slate-500">{totalCount - activeCount}</strong>개
        </span>
      </div>

      {/* Section List */}
      {filteredSections.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-12 text-center">
          <LayoutGrid className="size-12 mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500">
            {selectedProductId
              ? '이 상품에 연결된 섹션이 없습니다.'
              : '등록된 섹션이 없습니다.'}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            {selectedProductId
              ? '다른 상품을 선택하거나 섹션을 추가해주세요.'
              : '데이터베이스에 랜딩 섹션을 추가해주세요.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSections.map((section, index) => (
            <SectionCard
              key={section.id}
              section={section}
              isFirst={index === 0}
              isLast={index === filteredSections.length - 1}
              isToggling={togglingKey === section.section_key}
              isReordering={reorderingKey === section.section_key}
              onToggleActive={handleToggleActive}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
            />
          ))}
        </div>
      )}

      {/* Footer Hint */}
      {filteredSections.length > 0 && (
        <p className="text-xs text-slate-400 text-center">
          위/아래 화살표로 섹션 순서를 변경할 수 있습니다. 편집 버튼을 클릭하면 섹션 내용을 수정할 수 있습니다.
        </p>
      )}
    </div>
  )
}
