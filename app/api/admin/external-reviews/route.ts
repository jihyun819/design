import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

// GET: 모든 외부 리뷰 조회 (관리자)
export const GET = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServiceRoleClient()

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status') // pending, approved, rejected
  const limit = parseInt(searchParams.get('limit') || '20')
  const offset = parseInt(searchParams.get('offset') || '0')

  let query = supabase.from('external_reviews').select(
    `
      id,
      user_id,
      report_id,
      blog_url,
      title_extracted,
      content_extracted,
      keyword_matched,
      status,
      payback_amount,
      payback_status,
      admin_comment,
      created_at,
      verified_at,
      profiles (
        email,
        name
      ),
      reports (
        id
      )
    `,
    { count: 'exact' }
  )

  // 상태 필터링
  if (status && ['pending', 'verified', 'manual_review', 'approved', 'rejected'].includes(status)) {
    query = query.eq('status', status)
  }

  const { data: externalReviews, error, count } = await query
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('External reviews query error:', error)
    return NextResponse.json({ error: 'Failed to fetch external reviews' }, { status: 500 })
  }

  // 응답 데이터 변환
  const formattedReviews = externalReviews.map((review) => {
    const profile = Array.isArray(review.profiles) ? review.profiles[0] : review.profiles

    return {
      id: review.id,
      user_id: review.user_id,
      user_name: profile?.name || '이름 없음',
      user_email: profile?.email || '',
      report_id: review.report_id,
      blog_url: review.blog_url,
      title: review.title_extracted || '',
      content_preview: review.content_extracted
        ? review.content_extracted.substring(0, 100) + '...'
        : '',
      keyword_matched: review.keyword_matched || [],
      status: review.status,
      payback_amount: review.payback_amount,
      payback_status: review.payback_status,
      admin_comment: review.admin_comment || '',
      created_at: review.created_at,
      verified_at: review.verified_at,
    }
  })

  return NextResponse.json({
    success: true,
    external_reviews: formattedReviews,
    pagination: {
      total: count || 0,
      limit,
      offset,
      has_more: (count || 0) > offset + limit,
    },
  })
})
