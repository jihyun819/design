/**
 * BaseSupabaseRepository
 *
 * Supabase 기반 Repository의 공통 기능을 제공하는 유틸리티
 * 상속 대신 조합(composition)으로 사용 권장
 */

import { SupabaseClient, PostgrestError } from '@supabase/supabase-js'
import { Result } from '@/shared/result'
import { InfrastructureError, NotFoundError } from '@/domain/errors'

/**
 * Supabase 에러를 도메인 에러로 변환하는 헬퍼
 */
export function handleSupabaseError(
  error: PostgrestError,
  createNotFoundError?: (id: string) => NotFoundError,
  entityId?: string
): NotFoundError | InfrastructureError {
  // PGRST116: 데이터 없음 (single() 호출 시)
  if (error.code === 'PGRST116' && createNotFoundError) {
    return createNotFoundError(entityId || 'unknown')
  }

  // 기타 DB 에러
  return InfrastructureError.databaseError(error.message)
}

/**
 * 동시성 에러 생성 헬퍼
 */
export function createConcurrencyError(message: string): InfrastructureError {
  return InfrastructureError.concurrencyError(message)
}

/**
 * Repository 공통 옵션
 */
export interface RepositoryQueryOptions {
  limit?: number
  offset?: number
  orderBy?: string
  ascending?: boolean
}

/**
 * 페이지네이션 결과 생성 헬퍼
 */
export function createPaginatedResult<T>(
  items: T[],
  totalCount: number,
  page: number,
  pageSize: number
) {
  const totalPages = Math.ceil(totalCount / pageSize)
  return {
    items,
    totalCount,
    page,
    pageSize,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  }
}

/**
 * Base Repository 추상 클래스 (선택적 사용)
 */
export abstract class BaseSupabaseRepository<TEntity, TRow, TId extends { value: string }> {
  protected constructor(
    protected readonly supabase: SupabaseClient,
    protected readonly tableName: string
  ) {}

  protected abstract toEntity(row: TRow): TEntity
  protected abstract toRow(entity: TEntity): TRow
}
