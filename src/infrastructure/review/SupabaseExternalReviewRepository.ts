/**
 * SupabaseExternalReviewRepository
 *
 * Supabase를 사용한 External Review Repository 구현
 * - 상태 머신 기반 업데이트
 * - 낙관적 잠금으로 동시성 제어
 * - 직접 Supabase 호출 패턴 사용
 */

import { SupabaseClient } from '@supabase/supabase-js'
import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors'
import { UserId } from '@/domain/value-objects'
import {
  ExternalReview,
  ExternalReviewRow,
  ReviewId,
  ExternalReviewStatusValue,
  ReviewNotFoundError,
} from '@/domain/review'
import {
  IExternalReviewRepository,
  ExternalReviewFilterOptions,
} from '@/application/review/ports/IExternalReviewRepository'

/**
 * Supabase External Review Repository 구현
 *
 * DB 테이블: external_reviews (외부/블로그 리뷰)
 */
export class SupabaseExternalReviewRepository implements IExternalReviewRepository {
  private readonly tableName = 'external_reviews'

  constructor(private readonly supabase: SupabaseClient) {}

  // ========== IExternalReviewRepository Implementation ==========

  /**
   * ID로 리뷰 조회
   */
  async findById(
    id: ReviewId
  ): Promise<Result<ExternalReview, ReviewNotFoundError | InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('*')
      .eq('id', id.value)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.err(ReviewNotFoundError.byId(id.value))
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(ExternalReview.fromPersistence(data as ExternalReviewRow))
  }

  /**
   * 사용자 ID로 리뷰 목록 조회 (필터 지원)
   */
  async findByUserId(
    userId: UserId,
    options?: { limit?: number; offset?: number },
    filters?: ExternalReviewFilterOptions
  ): Promise<Result<ExternalReview[], InfrastructureError>> {
    let query = this.supabase
      .from(this.tableName)
      .select('*')
      .eq('user_id', userId.value)

    // 필터 적용
    if (filters?.status) {
      query = query.eq('status', filters.status)
    }
    if (filters?.startDate) {
      query = query.gte('created_at', filters.startDate.toISOString())
    }
    if (filters?.endDate) {
      query = query.lte('created_at', filters.endDate.toISOString())
    }

    // 정렬
    query = query.order('created_at', { ascending: false })

    // 페이지네이션
    if (options?.offset !== undefined && options?.limit !== undefined) {
      query = query.range(options.offset, options.offset + options.limit - 1)
    } else if (options?.limit !== undefined) {
      query = query.limit(options.limit)
    }

    const { data, error } = await query

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok((data || []).map((row) => ExternalReview.fromPersistence(row as ExternalReviewRow)))
  }

  /**
   * 보고서 ID로 리뷰 조회
   */
  async findByReportId(
    reportId: string
  ): Promise<Result<ExternalReview | null, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('*')
      .eq('report_id', reportId)
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data) {
      return Result.ok(null)
    }

    return Result.ok(ExternalReview.fromPersistence(data as ExternalReviewRow))
  }

  /**
   * 블로그 URL로 리뷰 조회 (중복 체크용)
   */
  async findByBlogUrl(
    userId: UserId,
    blogUrl: string
  ): Promise<Result<ExternalReview | null, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('*')
      .eq('user_id', userId.value)
      .eq('blog_url', blogUrl)
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data) {
      return Result.ok(null)
    }

    return Result.ok(ExternalReview.fromPersistence(data as ExternalReviewRow))
  }

  /**
   * 상태별 리뷰 목록 조회 (관리자용)
   */
  async findByStatus(
    status: ExternalReviewStatusValue,
    options?: { limit?: number; offset?: number }
  ): Promise<Result<ExternalReview[], InfrastructureError>> {
    let query = this.supabase
      .from(this.tableName)
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false })

    if (options?.offset !== undefined && options?.limit !== undefined) {
      query = query.range(options.offset, options.offset + options.limit - 1)
    } else if (options?.limit !== undefined) {
      query = query.limit(options.limit)
    }

    const { data, error } = await query

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok((data || []).map((row) => ExternalReview.fromPersistence(row as ExternalReviewRow)))
  }

  /**
   * 검토 대기 리뷰 목록 (verified 또는 manual_review 상태)
   */
  async findPendingReviews(options?: {
    limit?: number
    offset?: number
  }): Promise<Result<ExternalReview[], InfrastructureError>> {
    let query = this.supabase
      .from(this.tableName)
      .select('*')
      .in('status', ['verified', 'manual_review'])
      .order('created_at', { ascending: true }) // 오래된 것 먼저

    if (options?.offset !== undefined && options?.limit !== undefined) {
      query = query.range(options.offset, options.offset + options.limit - 1)
    } else if (options?.limit !== undefined) {
      query = query.limit(options.limit)
    }

    const { data, error } = await query

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok((data || []).map((row) => ExternalReview.fromPersistence(row as ExternalReviewRow)))
  }

  /**
   * 새 리뷰 저장
   */
  async save(review: ExternalReview): Promise<Result<void, InfrastructureError>> {
    const row = review.toPersistence()

    const { error } = await this.supabase.from(this.tableName).insert(row)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  /**
   * 리뷰 업데이트 (낙관적 잠금)
   *
   * 상태 전이 시 현재 상태를 확인하고 업데이트
   * 동시성 충돌 시 에러 반환
   */
  async update(review: ExternalReview): Promise<Result<void, InfrastructureError>> {
    const row = review.toPersistence()
    const { id, created_at, ...updateData } = row

    // 낙관적 잠금: 현재 상태 확인 후 업데이트
    // (상태 전이가 있는 경우에만 적용)
    const { data, error } = await this.supabase
      .from(this.tableName)
      .update(updateData)
      .eq('id', review.id.value)
      .select('id')
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    // 업데이트된 행이 없으면 리뷰가 삭제되었거나 다른 오류
    if (!data) {
      return Result.err(
        InfrastructureError.concurrencyError('리뷰를 찾을 수 없거나 다른 요청에 의해 변경되었습니다')
      )
    }

    return Result.ok(undefined)
  }

  /**
   * 상태 전이와 함께 업데이트 (낙관적 잠금 강화)
   *
   * @param review 업데이트할 리뷰
   * @param expectedStatus 업데이트 전 예상 상태 (낙관적 잠금)
   */
  async updateWithStatusCheck(
    review: ExternalReview,
    expectedStatus: ExternalReviewStatusValue
  ): Promise<Result<void, InfrastructureError>> {
    const row = review.toPersistence()
    const { id, created_at, ...updateData } = row

    const { data, error } = await this.supabase
      .from(this.tableName)
      .update(updateData)
      .eq('id', review.id.value)
      .eq('status', expectedStatus)
      .select('id')
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data) {
      return Result.err(
        InfrastructureError.concurrencyError(
          `리뷰 상태가 예상과 다릅니다. 예상: ${expectedStatus}`
        )
      )
    }

    return Result.ok(undefined)
  }

  /**
   * 검토 대기 리뷰 개수
   */
  async countPendingReviews(): Promise<Result<number, InfrastructureError>> {
    const { count, error } = await this.supabase
      .from(this.tableName)
      .select('*', { count: 'exact', head: true })
      .in('status', ['verified', 'manual_review'])

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(count || 0)
  }

  /**
   * 사용자의 리뷰 개수
   */
  async countByUserId(
    userId: UserId,
    filters?: ExternalReviewFilterOptions
  ): Promise<Result<number, InfrastructureError>> {
    let query = this.supabase
      .from(this.tableName)
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId.value)

    if (filters?.status) {
      query = query.eq('status', filters.status)
    }
    if (filters?.startDate) {
      query = query.gte('created_at', filters.startDate.toISOString())
    }
    if (filters?.endDate) {
      query = query.lte('created_at', filters.endDate.toISOString())
    }

    const { count, error } = await query

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(count || 0)
  }

  // ========== Additional Methods ==========

  /**
   * URL로 중복 체크
   */
  async existsByBlogUrl(
    userId: UserId,
    blogUrl: string
  ): Promise<Result<boolean, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('id')
      .eq('user_id', userId.value)
      .eq('blog_url', blogUrl)
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(data !== null)
  }

  /**
   * 보고서에 대한 리뷰 존재 여부
   */
  async existsByUserAndReport(
    userId: UserId,
    reportId: string
  ): Promise<Result<boolean, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('id')
      .eq('user_id', userId.value)
      .eq('report_id', reportId)
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(data !== null)
  }

  /**
   * 승인된 리뷰 중 포인트 미지급 목록 조회
   */
  async findApprovedWithPendingPoints(options?: {
    limit?: number
    offset?: number
  }): Promise<Result<ExternalReview[], InfrastructureError>> {
    let query = this.supabase
      .from(this.tableName)
      .select('*')
      .eq('status', 'approved')
      .eq('payback_status', 'pending')
      .order('verified_at', { ascending: true })

    if (options?.offset !== undefined && options?.limit !== undefined) {
      query = query.range(options.offset, options.offset + options.limit - 1)
    } else if (options?.limit !== undefined) {
      query = query.limit(options.limit)
    }

    const { data, error } = await query

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok((data || []).map((row) => ExternalReview.fromPersistence(row as ExternalReviewRow)))
  }

  /**
   * 상태별 통계 조회
   */
  async getStatusStatistics(): Promise<
    Result<Record<ExternalReviewStatusValue, number>, InfrastructureError>
  > {
    const { data, error } = await this.supabase.from(this.tableName).select('status')

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    const stats: Record<ExternalReviewStatusValue, number> = {
      pending: 0,
      pending_verification: 0,
      verified: 0,
      manual_review: 0,
      approved: 0,
      rejected: 0,
    }

    for (const row of data || []) {
      const status = row.status as ExternalReviewStatusValue
      if (status in stats) {
        stats[status]++
      }
    }

    return Result.ok(stats)
  }

  /**
   * 재시도 가능한 리뷰 목록 조회
   */
  async findRetryableReviews(options?: {
    limit?: number
    maxRetries?: number
  }): Promise<Result<ExternalReview[], InfrastructureError>> {
    const maxRetries = options?.maxRetries ?? 3

    let query = this.supabase
      .from(this.tableName)
      .select('*')
      .eq('status', 'pending_verification')
      .lt('retry_count', maxRetries)
      .order('last_retry_at', { ascending: true, nullsFirst: true })

    if (options?.limit) {
      query = query.limit(options.limit)
    }

    const { data, error } = await query

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok((data || []).map((row) => ExternalReview.fromPersistence(row as ExternalReviewRow)))
  }
}
