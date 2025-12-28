import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'

/**
 * GET /api/admin/security/suspicious
 * 의심 활동 로그 조회
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServiceRoleClient()
    const { searchParams } = new URL(request.url)

    const status = searchParams.get('status') || 'all' // all, pending, reviewed, confirmed, resolved
    const severity = searchParams.get('severity') || 'all' // all, low, medium, high, critical
    const activityType = searchParams.get('type') || 'all'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = (page - 1) * limit

    let query = supabase
      .from('suspicious_activities')
      .select(`
        *,
        user:profiles!suspicious_activities_user_id_fkey(id, name, email, phone),
        reviewer:profiles!suspicious_activities_reviewed_by_fkey(id, name, email)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (status !== 'all') {
      query = query.eq('status', status)
    }

    if (severity !== 'all') {
      query = query.eq('severity', severity)
    }

    if (activityType !== 'all') {
      query = query.eq('activity_type', activityType)
    }

    const { data, count, error } = await query

    if (error) {
      throw error
    }

    // 통계 조회
    const { data: statsData } = await supabase
      .from('suspicious_activities')
      .select('status, severity')

    const stats = {
      total: statsData?.length || 0,
      pending: statsData?.filter(s => s.status === 'pending').length || 0,
      critical: statsData?.filter(s => s.severity === 'critical').length || 0,
      high: statsData?.filter(s => s.severity === 'high').length || 0,
    }

    return NextResponse.json({
      success: true,
      suspicious_activities: data || [],
      stats,
      pagination: {
        page,
        limit,
        total: count || 0,
        total_pages: Math.ceil((count || 0) / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching suspicious activities:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch suspicious activities' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/admin/security/suspicious
 * 의심 활동 상태 업데이트 (검토 완료, 차단 처리 등)
 */
export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createServiceRoleClient()
    const body = await request.json()

    const { id, status, action_taken, reviewed_by } = body

    if (!id || !status) {
      return NextResponse.json(
        { success: false, error: 'ID와 상태가 필요합니다' },
        { status: 400 }
      )
    }

    const updateData: Record<string, unknown> = {
      status,
      reviewed_at: new Date().toISOString(),
    }

    if (action_taken) {
      updateData.action_taken = action_taken
    }

    if (reviewed_by) {
      updateData.reviewed_by = reviewed_by
    }

    const { data, error } = await supabase
      .from('suspicious_activities')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json({
      success: true,
      suspicious_activity: data,
    })
  } catch (error) {
    console.error('Error updating suspicious activity:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update suspicious activity' },
      { status: 500 }
    )
  }
}
