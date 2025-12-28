/**
 * Admin Lucky Shop Products Page (Server Component)
 *
 * 럭키상점 상품 관리 페이지
 *
 * SOLID 원칙:
 * - S: 초기 데이터 로드 및 페이지 레이아웃만 담당
 * - D: Supabase 클라이언트 추상화 활용
 */

import { createServerSupabaseClient } from '@/lib/supabase/server'
import { LuckyShopProductList } from '@/components/admin/LuckyShopProductList'
import type { Database } from '@/types/database'

export const metadata = {
  title: '럭키상점 상품 관리 | 럭키베리 관리자',
  description: '럭키상점 상품을 관리합니다',
}

type ShopProduct = Database['public']['Tables']['content_shop_products']['Row']

async function getProducts(): Promise<ShopProduct[]> {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('content_shop_products')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch products:', error)
    return []
  }

  return data || []
}

export default async function AdminLuckyShopPage() {
  const products = await getProducts()

  return (
    <div className="space-y-6">
      <LuckyShopProductList initialProducts={products} />
    </div>
  )
}
