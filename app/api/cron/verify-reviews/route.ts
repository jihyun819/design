import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { attemptFullVerification } from '@/lib/services/verificationService'

const MAX_RETRY_COUNT = 3
const BATCH_SIZE = 10

/**
 * Cron Job: 외부 리뷰 자동 검증
 * - pending_verification 상태의 리뷰를 배치로 검증
 * - 재시도 횟수 초과 시 manual_review로 전환
 *
 * 호출 주기: 5분마다 (cron-job.org에서 설정)
 * 인증: x-cron-secret 헤더
 */
export async function GET(request: NextRequest) {
  // Cron 인증 확인
  const cronSecret = request.headers.get('x-cron-secret')
  const expectedSecret = process.env.CRON_SECRET

  if (!expectedSecret || cronSecret !== expectedSecret) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  // Service Role Client (RLS 우회)
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  try {
    // pending_verification 상태의 리뷰 조회 (배치 크기 제한)
    const { data: pendingReviews, error: fetchError } = await supabase
      .from('external_reviews')
      .select('id, blog_url, retry_count')
      .eq('status', 'pending_verification')
      .lt('retry_count', MAX_RETRY_COUNT)
      .order('last_retry_at', { ascending: true, nullsFirst: true })
      .limit(BATCH_SIZE)

    if (fetchError) {
      console.error('Failed to fetch pending reviews:', fetchError)
      return NextResponse.json(
        { error: 'Failed to fetch pending reviews' },
        { status: 500 }
      )
    }

    if (!pendingReviews || pendingReviews.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No pending reviews to verify',
        processed: 0,
      })
    }

    // 검증 결과 집계
    const results = {
      processed: 0,
      verified: 0,
      manual_review: 0,
      still_pending: 0,
      errors: [] as string[],
    }

    // 각 리뷰 검증 (순차 처리로 FastAPI 부하 분산)
    for (const review of pendingReviews) {
      try {
        const verificationResult = await attemptFullVerification(review.blog_url)
        results.processed++

        const newRetryCount = review.retry_count + 1
        const isMaxRetry = newRetryCount >= MAX_RETRY_COUNT

        // 상태 결정
        let newStatus: string
        if (verificationResult.success) {
          newStatus = verificationResult.status
        } else if (isMaxRetry) {
          // 재시도 초과 시 manual_review로 전환
          newStatus = 'manual_review'
        } else {
          // 아직 재시도 가능
          newStatus = 'pending_verification'
        }

        // 업데이트 데이터 구성
        const updateData: Record<string, unknown> = {
          status: newStatus,
          retry_count: newRetryCount,
          last_retry_at: new Date().toISOString(),
        }

        // 검증 성공 시 크롤링 데이터도 업데이트
        if (verificationResult.success && verificationResult.crawlResult) {
          updateData.title_extracted = verificationResult.crawlResult.title || null
          updateData.content_extracted = verificationResult.crawlResult.content_preview || null
          updateData.keyword_matched = verificationResult.crawlResult.keywords_matched || []

          if (newStatus === 'verified') {
            updateData.verified_at = new Date().toISOString()
          }
        }

        // DB 업데이트
        const { error: updateError } = await supabase
          .from('external_reviews')
          .update(updateData)
          .eq('id', review.id)

        if (updateError) {
          results.errors.push(`Review ${review.id}: ${updateError.message}`)
          continue
        }

        // 결과 집계
        if (newStatus === 'verified') {
          results.verified++
        } else if (newStatus === 'manual_review') {
          results.manual_review++
        } else {
          results.still_pending++
        }
      } catch (error) {
        results.errors.push(
          `Review ${review.id}: ${error instanceof Error ? error.message : 'Unknown error'}`
        )
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${results.processed} reviews`,
      results,
    })
  } catch (error) {
    console.error('Cron job error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
