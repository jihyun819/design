'use client'

import { useState } from 'react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { Textarea } from '@/components/ui-base/textarea'
import { Switch } from '@/components/ui-base/switch'
import { Checkbox } from '@/components/ui-base/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui-base/select'
import { Product, ProductCategory, ProductFormData, ProductType } from '@/types/admin'

interface ProductFormProps {
  product?: Product
  categories: ProductCategory[]
  onSubmit: (data: ProductFormData) => Promise<void>
  onCancel: () => void
}

export function ProductForm({ product, categories, onSubmit, onCancel }: ProductFormProps) {
  const [formData, setFormData] = useState<ProductFormData>({
    name: product?.name || '',
    description: product?.description || '',
    product_type: product?.product_type || 'individual',
    price: product?.price || 30000,
    discount_price: product?.discount_price || null,
    is_active: product?.is_active ?? true,
    category_ids: product?.categories?.map((c) => c.id) || [],
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await onSubmit(formData)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCategoryToggle = (categoryId: string) => {
    setFormData((prev) => ({
      ...prev,
      category_ids: prev.category_ids.includes(categoryId)
        ? prev.category_ids.filter((id) => id !== categoryId)
        : [...prev.category_ids, categoryId],
    }))
  }

  const handleProductTypeChange = (value: ProductType) => {
    setFormData((prev) => ({
      ...prev,
      product_type: value,
      // 개별 상품으로 변경 시 카테고리 초기화
      category_ids: value === 'individual' ? [] : prev.category_ids,
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{product ? '상품 수정' : '새 상품 추가'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">상품명 *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="예: 사주 풀이 기본"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">설명</Label>
            <Textarea
              id="description"
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="상품 설명을 입력하세요"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="product_type">상품 타입 *</Label>
            <Select
              value={formData.product_type}
              onValueChange={(value) => value && handleProductTypeChange(value as ProductType)}
            >
              <SelectTrigger>
                <SelectValue placeholder="상품 타입 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="individual">개별 상품</SelectItem>
                <SelectItem value="package">패키지 상품</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="price">정가 (원) *</Label>
              <Input
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                min={0}
                step={100}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discount_price">할인가 (원)</Label>
              <Input
                id="discount_price"
                type="number"
                value={formData.discount_price || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    discount_price: e.target.value ? parseInt(e.target.value) : null,
                  })
                }
                min={0}
                step={100}
                placeholder="할인가 없음"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="is_active">활성화</Label>
            <Switch
              id="is_active"
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
            />
          </div>

          {formData.product_type === 'package' && (
            <div className="space-y-2">
              <Label>카테고리 선택 (패키지 상품)</Label>
              <div className="space-y-2 rounded-md border p-4">
                {categories.length === 0 ? (
                  <p className="text-sm text-slate-500">등록된 카테고리가 없습니다.</p>
                ) : (
                  categories.map((category) => (
                    <div key={category.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={category.id}
                        checked={formData.category_ids.includes(category.id)}
                        onCheckedChange={() => handleCategoryToggle(category.id)}
                      />
                      <label
                        htmlFor={category.id}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {category.name}
                      </label>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          취소
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? '저장 중...' : product ? '수정' : '추가'}
        </Button>
      </div>
    </form>
  )
}
