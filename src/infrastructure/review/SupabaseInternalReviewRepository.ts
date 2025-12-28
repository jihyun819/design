/**
 * SupabaseInternalReviewRepository
 *
 * Supabase를 사용한 Internal Review Repository 구현
 * - 직접 Supabase 호출 패턴 사용
 */

import { SupabaseClient } from '@supabase/supabase-js'
import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors'
import { UserId } from '@/domain/value-objects'
import {
  InternalReview,
  InternalReviewRow,
  ReviewId,
  ReviewNotFoundError,
} from '@/domain/review'
import { IInternalReviewRepository } from '@/application/review/ports/IInternalReviewRepository'

/**
 * Supabase Internal Review Repository 구현
 *
 * DB 테이블: reviews (내부 리뷰)
 */
export class SupabaseInternalReviewRepository implements IInternalReviewRepository {
  private readonly tableName = 'reviews'

  constructor(private readonly supabase: SupabaseClient) {}

  // ========== IInternalReviewRepository Implementation ==========

  /**
   * ID로 리뷰 조회
   */
  async findById(
    id: ReviewId
  ): Promise<Result<InternalReview, ReviewNotFoundError | InfrastructureError>> {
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

    return Result.ok(InternalReview.fromPersistence(data as InternalReviewRow))
  }

  /**
   * 사용자 ID로 리뷰 목록 조회
   */
  async findByUserId(
    userId: UserId,
    options?: { limit?: number; offset?: number }
  ): Promise<Result<InternalReview[], InfrastructureError>> {
    let query = this.supabase
      .from(this.tableName)
      .select('*')
      .eq('user_id', userId.value)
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

    return Result.ok((data || []).map((row) => InternalReview.fromPersistence(row as InternalReviewRow)))
  }

  /**
   * 보고서 ID로 리뷰 조회
   */
  async findByReportId(
    reportId: string
  ): Promise<Result<InternalReview | null, InfrastructureError>> {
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

    return Result.ok(InternalReview.fromPersistence(data as InternalReviewRow))
  }

  /**
   * 공개 리뷰 목록 조회
   */
  async findPublicReviews(options?: {
    limit?: number
    offset?: number
  }): Promise<Result<InternalReview[], InfrastructureError>> {
    let query = this.supabase
      .from(this.tableName)
      .select('*')
      .eq('is_public', true)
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

    return Result.ok((data || []).map((row) => InternalReview.fromPersistence(row as InternalReviewRow)))
  }

  /**
   * 사용자가 해당 보고서에 리뷰를 작성했는지 확인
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
   * 새 리뷰 저장
   */
  async save(review: InternalReview): Promise<Result<void, InfrastructureError>> {
    const row = review.toPersistence()

    const { error } = await this.supabase.from(this.tableName).insert(row)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  /**
   * 리뷰 업데이트
   */
  async update(review: InternalReview): Promise<Result<void, InfrastructureError>> {
    const row = review.toPersistence()
    const { id, created_at, ...updateData } = row

    const { error } = await this.supabase
      .from(this.tableName)
      .update(updateData)
      .eq('id', review.id.value)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  /**
   * 리뷰 삭제
   */
  async delete(id: ReviewId): Promise<Result<void, InfrastructureError>> {
    const { error } = await this.supabase
      .from(this.tableName)
      .delete()
      .eq('id', id.value)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  /**
   * 공개 리뷰 개수 조회
   */
  async countPublicReviews(): Promise<Result<number, InfrastructureError>> {
    const { count, error } = await this.supabase
      .from(this.tableName)
      .select('*', { count: 'exact', head: true })
      .eq('is_public', true)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(count || 0)
  }

  // ========== Additional Methods ==========

  /**
   * 사용자의 리뷰 개수 조회
   */
  async countByUserId(userId: UserId): Promise<Result<number, InfrastructureError>> {
    const { count, error } = await this.supabase
      .from(this.tableName)
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId.value)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(count || 0)
  }

  /**
   * 평균 별점 조회
   */
  async getAverageRating(): Promise<Result<number | null, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('rating')
      .eq('is_public', true)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data || data.length === 0) {
      return Result.ok(null)
    }

    const sum = data.reduce((acc, row) => acc + (row.rating || 0), 0)
    return Result.ok(sum / data.length)
  }

  /**
   * 별점별 개수 조회
   */
  async getRatingDistribution(): Promise<
    Result<Record<number, number>, InfrastructureError>
  > {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('rating')
      .eq('is_public', true)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    for (const row of data || []) {
      const rating = row.rating as number
      if (rating >= 1 && rating <= 5) {
        distribution[rating]++
      }
    }

    return Result.ok(distribution)
  }
}
