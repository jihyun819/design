/**
 * Admin Categories Page (Server Component)
 *
 * 카테고리 관리 페이지
 *
 * SOLID 원칙:
 * - S: 초기 데이터 로드 및 페이지 레이아웃만 담당
 * - D: Supabase 클라이언트 추상화 활용
 */

import { createServerSupabaseClient } from '@/lib/supabase/server'
import { CategoryList } from '@/components/admin/CategoryList'
import { ProductCategory } from '@/types/admin'

export const metadata = {
  title: '카테고리 관리 | 럭키베리 관리자',
  description: '상품 카테고리를 관리합니다',
}

async function getCategories(): Promise<ProductCategory[]> {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('product_categories')
    .select('*')
    .order('display_order', { ascending: true })

  if (error) {
    console.error('Failed to fetch categories:', error)
    return []
  }

  return data || []
}

export default async function AdminCategoriesPage() {
  const categories = await getCategories()

  return (
    <div className="space-y-6">
      <CategoryList initialCategories={categories} />
    </div>
  )
}
