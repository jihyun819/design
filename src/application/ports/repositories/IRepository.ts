/**
 * Base Repository Interface
 *
 * 모든 Repository가 구현해야 하는 기본 인터페이스
 * Generic CRUD 연산 정의
 */

import { Result } from '@/shared/result'
import { DomainError } from '@/domain/errors'

/**
 * 기본 Repository 인터페이스
 * @template T Entity 타입
 * @template ID ID Value Object 타입
 */
export interface IRepository<T, ID> {
  /**
   * ID로 엔티티 조회
   * @param id 엔티티 ID
   * @returns 엔티티 또는 null (없는 경우)
   */
  findById(id: ID): Promise<Result<T | null, DomainError>>

  /**
   * 엔티티 저장 (생성 또는 업데이트)
   * @param entity 저장할 엔티티
   * @returns 저장된 엔티티
   */
  save(entity: T): Promise<Result<T, DomainError>>

  /**
   * ID로 엔티티 삭제
   * @param id 삭제할 엔티티 ID
   */
  delete(id: ID): Promise<Result<void, DomainError>>

  /**
   * 엔티티 존재 여부 확인
   * @param id 확인할 엔티티 ID
   */
  exists(id: ID): Promise<Result<boolean, DomainError>>
}

/**
 * 읽기 전용 Repository 인터페이스
 * CQRS 패턴에서 Query 측에서 사용
 */
export interface IReadOnlyRepository<T, ID> {
  findById(id: ID): Promise<Result<T | null, DomainError>>
  exists(id: ID): Promise<Result<boolean, DomainError>>
}

/**
 * 페이지네이션 결과
 */
export interface PaginatedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

/**
 * 페이지네이션 옵션
 */
export interface PaginationOptions {
  page: number
  pageSize: number
}

/**
 * 정렬 옵션
 */
export interface SortOptions<T> {
  field: keyof T
  direction: 'asc' | 'desc'
}
