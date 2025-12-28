/**
 * GiftExchange Repository Interface
 *
 * 기프트 교환 도메인의 Repository 인터페이스
 * 기프트 교환 영속성 연산 정의
 */

import { Result } from '@/shared/result'
import { NotFoundError, InfrastructureError } from '@/domain/errors'
import { UserId } from '@/domain/value-objects'
import { GiftExchange, ExchangeId } from '@/domain/giftshop'

/**
 * 페이지네이션 옵션
 */
export interface PaginationOptions {
  limit?: number
  offset?: number
}

/**
 * GiftExchange Repository 인터페이스
 */
export interface IGiftExchangeRepository {
  /**
   * ExchangeId로 교환 내역 조회
   * @param id 교환 ID
   */
  findById(id: ExchangeId): Promise<Result<GiftExchange, NotFoundError | InfrastructureError>>

  /**
   * 사용자 ID로 교환 내역 목록 조회
   * @param userId 사용자 ID
   * @param options 페이지네이션 옵션
   */
  findByUserId(
    userId: UserId,
    options?: PaginationOptions
  ): Promise<Result<GiftExchange[], InfrastructureError>>

  /**
   * 새 교환 내역 저장
   * @param exchange 저장할 교환 엔티티
   */
  save(exchange: GiftExchange): Promise<Result<void, InfrastructureError>>

  /**
   * 기존 교환 내역 업데이트
   * @param exchange 업데이트할 교환 엔티티
   */
  update(exchange: GiftExchange): Promise<Result<void, InfrastructureError>>

  /**
   * 사용자의 교환 내역 개수 조회
   * @param userId 사용자 ID
   */
  countByUserId(userId: UserId): Promise<Result<number, InfrastructureError>>
}
