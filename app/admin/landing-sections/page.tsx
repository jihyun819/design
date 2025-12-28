/**
 * Admin Landing Sections Page (Server Component)
 *
 * 랜딩 페이지 섹션 관리 목록 - 상품별 관리 지원
 *
 * SOLID 원칙:
 * - S: 초기 데이터 로드 및 페이지 레이아웃만 담당
 * - D: Supabase 클라이언트 추상화 활용
 */

import { createServerSupabaseClient } from '@/lib/supabase/server'
import { SectionList } from '@/components/admin/landing-sections'
import type { LandingSectionRow } from '@/types/landing-sections'

export const metadata = {
  title: '랜딩 섹션 관리 | 럭키베리 관리자',
  description: '랜딩 페이지 섹션을 관리합니다',
}

interface ProductOption {
  id: string
  name: string
  is_featured: boolean
}

async function getProducts(): Promise<ProductOption[]> {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('product_categories')
    .select('id, name, is_featured')
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) {
    console.error('Failed to fetch products:', error)
    return []
  }

  return data || []
}

async function getSections(): Promise<LandingSectionRow[]> {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('landing_sections')
    .select('*')
    .order('display_order', { ascending: true })

  if (error) {
    console.error('Failed to fetch landing sections:', error)
    return []
  }

  return data || []
}

export default async function AdminLandingSectionsPage() {
  const [sections, products] = await Promise.all([
    getSections(),
    getProducts(),
  ])

  return (
    <div className="space-y-6">
      <SectionList
        initialSections={sections}
        products={products}
      />
    </div>
  )
}
