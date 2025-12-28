import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'

/**
 * GET /api/admin/security/blocked
 * 차단 목록 조회
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServiceRoleClient()
    const { searchParams } = new URL(request.url)

    const type = searchParams.get('type') || 'all' // all, permanent, temporary, suspicious
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = (page - 1) * limit

    let query = supabase
      .from('blocked_users')
      .select(`
        *,
        user:profiles!blocked_users_user_id_fkey(id, name, email, phone),
        blocker:profiles!blocked_users_blocked_by_fkey(id, name, email)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (type !== 'all') {
      query = query.eq('block_type', type)
    }

    const { data, count, error } = await query

    if (error) {
      throw error
    }

    // 통계 조회
    const { data: statsData } = await supabase
      .from('blocked_users')
      .select('block_type')

    const stats = {
      total: statsData?.length || 0,
      permanent: statsData?.filter(b => b.block_type === 'permanent').length || 0,
      temporary: statsData?.filter(b => b.block_type === 'temporary').length || 0,
      suspicious: statsData?.filter(b => b.block_type === 'suspicious').length || 0,
    }

    return NextResponse.json({
      success: true,
      blocked_users: data || [],
      stats,
      pagination: {
        page,
        limit,
        total: count || 0,
        total_pages: Math.ceil((count || 0) / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching blocked users:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch blocked users' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/admin/security/blocked
 * 차단 추가 (전화번호 또는 사용자)
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServiceRoleClient()
    const body = await request.json()

    const {
      phone_number,
      user_id,
      block_type,
      block_reason,
      blocked_by,
      unblock_at,
      notes,
    } = body

    // 최소 하나의 식별자 필요
    if (!phone_number && !user_id) {
      return NextResponse.json(
        { success: false, error: '전화번호 또는 사용자 ID가 필요합니다' },
        { status: 400 }
      )
    }

    if (!block_type || !block_reason) {
      return NextResponse.json(
        { success: false, error: '차단 유형과 사유가 필요합니다' },
        { status: 400 }
      )
    }

    // 중복 체크
    let existingQuery = supabase
      .from('blocked_users')
      .select('id')
      .in('block_type', ['permanent', 'temporary'])

    if (phone_number) {
      existingQuery = existingQuery.eq('phone_number', phone_number)
    } else if (user_id) {
      existingQuery = existingQuery.eq('user_id', user_id)
    }

    const { data: existing } = await existingQuery.maybeSingle()

    if (existing) {
      return NextResponse.json(
        { success: false, error: '이미 차단된 대상입니다' },
        { status: 409 }
      )
    }

    // 차단 추가
    const { data, error } = await supabase
      .from('blocked_users')
      .insert({
        phone_number: phone_number || null,
        user_id: user_id || null,
        block_type,
        block_reason,
        blocked_by,
        unblock_at: unblock_at || null,
        notes: notes || null,
      })
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json({
      success: true,
      blocked_user: data,
    })
  } catch (error) {
    console.error('Error blocking user:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to block user' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/admin/security/blocked
 * 차단 해제
 */
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createServiceRoleClient()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID가 필요합니다' },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from('blocked_users')
      .delete()
      .eq('id', id)

    if (error) {
      throw error
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error unblocking user:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to unblock user' },
      { status: 500 }
    )
  }
}
