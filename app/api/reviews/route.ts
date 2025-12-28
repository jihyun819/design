import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { submitInternalReviewSchema } from '@/lib/validations/review'
import { z } from 'zod'

// POST: 내부 리뷰 작성
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()

    // 인증 체크
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Request body 파싱
    const body = await request.json()

    // Zod 스키마 검증
    const validationResult = submitInternalReviewSchema.safeParse(body)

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

    const { report_id, rating, comment, is_public } = validationResult.data

    // 보고서 소유권 확인
    const { data: report, error: reportError } = await supabase
      .from('reports')
      .select('id, user_id, status')
      .eq('id', report_id)
      .single()

    if (reportError || !report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 })
    }

    if (report.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden: Not your report' }, { status: 403 })
    }

    // 보고서가 완료된 경우에만 리뷰 가능
    if (report.status !== 'completed') {
      return NextResponse.json(
        { error: 'Cannot review incomplete report' },
        { status: 400 }
      )
    }

    // 이미 리뷰를 작성했는지 확인
    const { data: existingReview } = await supabase
      .from('reviews')
      .select('id')
      .eq('report_id', report_id)
      .eq('user_id', user.id)
      .single()

    if (existingReview) {
      return NextResponse.json(
        { error: 'You have already reviewed this report' },
        { status: 400 }
      )
    }

    // 리뷰 생성
    const { data: review, error: reviewError } = await supabase
      .from('reviews')
      .insert({
        user_id: user.id,
        report_id,
        rating,
        comment: comment || null,
        is_public: is_public ?? true,
      })
      .select()
      .single()

    if (reviewError) {
      console.error('Review creation error:', reviewError)
      return NextResponse.json({ error: 'Failed to create review' }, { status: 500 })
    }

    return NextResponse.json(
      {
        success: true,
        review,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// GET: 공개 리뷰 목록 조회
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = parseInt(searchParams.get('offset') || '0')

    // 공개 리뷰만 조회
    const { data: reviews, error } = await supabase
      .from('reviews')
      .select(
        `
        id,
        rating,
        comment,
        created_at,
        profiles (
          name
        )
      `
      )
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      console.error('Reviews query error:', error)
      return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 })
    }

    // 응답 데이터 변환
    const formattedReviews = reviews.map((review) => {
      const profile = Array.isArray(review.profiles) ? review.profiles[0] : review.profiles

      return {
        id: review.id,
        rating: review.rating,
        comment: review.comment || '',
        user_name: profile?.name || '익명',
        created_at: review.created_at,
      }
    })

    return NextResponse.json({
      success: true,
      reviews: formattedReviews,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
