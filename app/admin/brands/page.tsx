/**
 * Admin Brands Page (Server Component)
 *
 * 브랜드-카테고리 매핑 관리 페이지
 *
 * SOLID 원칙:
 * - S: 초기 데이터 로드 및 페이지 레이아웃만 담당
 * - D: Supabase 클라이언트 추상화 활용
 */

import { createServerSupabaseClient } from '@/lib/supabase/server'
import { BrandList } from '@/components/admin/BrandList'
import { BrandCategoryMapping } from '@/types/brand'

export const metadata = {
  title: '브랜드 매핑 관리 | 럭키베리 관리자',
  description: '기프티쇼 브랜드-카테고리 매핑을 관리합니다',
}

async function getBrands(): Promise<BrandCategoryMapping[]> {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('brand_category_mappings')
    .select('*')
    .order('brand_name', { ascending: true })

  if (error) {
    console.error('Failed to fetch brands:', error)
    return []
  }

  return data || []
}

export default async function AdminBrandsPage() {
  const brands = await getBrands()

  return (
    <div className="space-y-6">
      <BrandList initialBrands={brands} />
    </div>
  )
}