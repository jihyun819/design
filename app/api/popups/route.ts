import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

/**
 * 공개 팝업 조회 API
 * 현재 활성화된 팝업만 반환 (RLS 정책에 따름)
 */

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient()
    const now = new Date().toISOString()

    // 활성화된 팝업만 조회 (RLS 정책으로도 제한됨)
    const { data: popups, error } = await supabase
      .from('promotion_popups')
      .select('id, image_url, link_url, link_target, show_today_close, display_order')
      .eq('is_active', true)
      .or(`start_date.is.null,start_date.lte.${now}`)
      .or(`end_date.is.null,end_date.gte.${now}`)
      .order('display_order', { ascending: true })

    if (error) {
      console.error('Popups query error:', error)
      return NextResponse.json({ error: 'Failed to fetch popups' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      popups: popups || [],
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
