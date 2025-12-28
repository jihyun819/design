/**
 * Landing Page Editor Page
 *
 * 제품 카테고리별 랜딩 페이지 편집 페이지
 * Server Component로 초기 데이터 조회
 */

import { notFound } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { checkAdminAuth } from '@/lib/admin'
import { LandingContentEditor } from '@/components/admin/landing-editor/LandingContentEditor'

interface PageProps {
  params: Promise<{ productId: string }>
}

export default async function LandingEditorPage({ params }: PageProps) {
  const { productId } = await params

  // 관리자 인증
  const { isAdmin } = await checkAdminAuth()
  if (!isAdmin) {
    return notFound()
  }

  // 카테고리 데이터 조회
  const supabase = await createServerSupabaseClient()
  const { data: category, error } = await supabase
    .from('product_categories')
    .select('id, name, landing_content')
    .eq('id', productId)
    .single()

  if (error || !category) {
    return notFound()
  }

  return (
    <div className="h-screen overflow-hidden">
      <LandingContentEditor
        categoryId={category.id}
        categoryName={category.name}
        initialData={category.landing_content}
      />
    </div>
  )
}
