import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import {
  toggleInternalReviewPublicSchema,
  deleteInternalReviewSchema,
} from '@/lib/validations/review'

// GET: Review list for admin
export const GET = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServiceRoleClient()

  const { searchParams } = new URL(request.url)
  const limit = parseInt(searchParams.get('limit') || '50')
  const offset = parseInt(searchParams.get('offset') || '0')
  const isPublic = searchParams.get('is_public')

  let query = supabase
    .from('reviews')
    .select(
      `
      id,
      rating,
      comment,
      is_public,
      created_at,
      user_id,
      report_id,
      profiles (
        name,
        email
      ),
      reports (
        id,
        status
      )
    `,
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })

  if (isPublic === 'true') {
    query = query.eq('is_public', true)
  } else if (isPublic === 'false') {
    query = query.eq('is_public', false)
  }

  const { data: reviews, error, count } = await query.range(offset, offset + limit - 1)

  if (error) {
    console.error('Reviews query error:', error)
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 })
  }

  const formattedReviews = reviews.map((review) => {
    const profile = Array.isArray(review.profiles) ? review.profiles[0] : review.profiles
    const report = Array.isArray(review.reports) ? review.reports[0] : review.reports

    return {
      id: review.id,
      rating: review.rating,
      comment: review.comment || '',
      is_public: review.is_public,
      created_at: review.created_at,
      user_id: review.user_id,
      user_name: profile?.name || 'Anonymous',
      user_email: profile?.email || '',
      report_id: review.report_id,
      report_status: report?.status || '',
    }
  })

  // 전체 통계 (필터링되지 않은 전체 데이터)
  const { count: totalCount } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true })

  const { count: publicCount } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true })
    .eq('is_public', true)

  // 평균 별점 직접 계산
  const { data: ratingsData } = await supabase
    .from('reviews')
    .select('rating')

  let averageRating = 0
  if (ratingsData && ratingsData.length > 0) {
    const sum = ratingsData.reduce((acc, r) => acc + (r.rating || 0), 0)
    averageRating = Math.round((sum / ratingsData.length) * 10) / 10 // 소수점 1자리
  }

  return NextResponse.json({
    success: true,
    reviews: formattedReviews,
    pagination: {
      total: count || 0, // 필터링된 결과의 총 개수
      limit,
      offset,
      has_more: (count || 0) > offset + limit,
    },
    stats: {
      total: totalCount || 0,
      public: publicCount || 0,
      private: (totalCount || 0) - (publicCount || 0),
      average_rating: averageRating,
    },
  })
})

// PUT: Toggle review visibility or delete
export const PUT = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServiceRoleClient()

  // Request body 파싱
  const body = await request.json()
  const { action } = body

  // action에 따라 적절한 스키마 선택하여 검증
  if (action === 'delete') {
    const validationResult = deleteInternalReviewSchema.safeParse(body)

    if (!validationResult.success) {
      const errors = validationResult.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      )
    }

    const { review_id } = validationResult.data

    // Review 존재 확인
    const { data: existingReview, error: checkError } = await supabase
      .from('reviews')
      .select('id')
      .eq('id', review_id)
      .single()

    if (checkError || !existingReview) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 })
    }

    const { error: deleteError } = await supabase.from('reviews').delete().eq('id', review_id)

    if (deleteError) {
      console.error('Review delete error:', deleteError)
      return NextResponse.json({ error: 'Failed to delete review' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: 'Review deleted successfully',
    })
  }

  // Toggle public/private
  const validationResult = toggleInternalReviewPublicSchema.safeParse(body)

  if (!validationResult.success) {
    const errors = validationResult.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }))
    return NextResponse.json(
      { error: 'Validation failed', details: errors },
      { status: 400 }
    )
  }

  const { review_id, is_public } = validationResult.data

  // Review 존재 확인
  const { data: existingReview, error: checkError } = await supabase
    .from('reviews')
    .select('id')
    .eq('id', review_id)
    .single()

  if (checkError || !existingReview) {
    return NextResponse.json({ error: 'Review not found' }, { status: 404 })
  }

  // Toggle public/private
  const { data: review, error: updateError } = await supabase
    .from('reviews')
    .update({ is_public })
    .eq('id', review_id)
    .select()
    .single()

  if (updateError) {
    console.error('Review update error:', updateError)
    return NextResponse.json({ error: 'Failed to update review' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    message: `Review visibility updated to ${is_public ? 'public' : 'private'}`,
    review,
  })
})
