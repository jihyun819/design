/**
 * Admin Popups Page (Server Component)
 *
 * 프로모션 팝업 관리 페이지
 */

import { createServerSupabaseClient } from '@/lib/supabase/server'
import { PopupList } from '@/components/admin/PopupList'
import type { PromotionPopup } from '@/types/admin/popup'

export const metadata = {
  title: '프로모션 팝업 | 럭키베리 관리자',
  description: '프로모션 팝업을 관리합니다',
}

async function getPopups(): Promise<PromotionPopup[]> {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('promotion_popups')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch popups:', error)
    return []
  }

  return (data || []) as PromotionPopup[]
}

export default async function AdminPopupsPage() {
  const popups = await getPopups()

  return (
    <div className="space-y-6">
      <PopupList initialPopups={popups} />
    </div>
  )
}
