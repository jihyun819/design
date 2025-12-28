/**
 * SupabaseGiftExchangeRepository
 *
 * Supabase를 사용한 GiftExchange Repository 구현
 */

import { SupabaseClient } from '@supabase/supabase-js'
import { Result } from '@/shared/result'
import { NotFoundError, InfrastructureError } from '@/domain/errors'
import { UserId } from '@/domain/value-objects'
import {
  GiftExchange,
  ExchangeId,
  GiftExchangeRow,
  ExchangeNotFoundError,
} from '@/domain/giftshop'
import {
  IGiftExchangeRepository,
  PaginationOptions,
} from '@/application/giftshop/ports/IGiftExchangeRepository'

/**
 * Supabase GiftExchange Repository 구현
 */
export class SupabaseGiftExchangeRepository implements IGiftExchangeRepository {
  private readonly tableName = 'gifti_exchanges'

  constructor(private readonly supabase: SupabaseClient) {}

  /**
   * ExchangeId로 교환 내역 조회
   */
  async findById(
    id: ExchangeId
  ): Promise<Result<GiftExchange, NotFoundError | InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('*')
      .eq('id', id.value)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.err(new ExchangeNotFoundError(id.value))
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data) {
      return Result.err(new ExchangeNotFoundError(id.value))
    }

    return Result.ok(GiftExchange.fromPersistence(data as GiftExchangeRow))
  }

  /**
   * 사용자 ID로 교환 내역 목록 조회
   */
  async findByUserId(
    userId: UserId,
    options: PaginationOptions = {}
  ): Promise<Result<GiftExchange[], InfrastructureError>> {
    const { limit = 10, offset = 0 } = options

    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('*')
      .eq('user_id', userId.value)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    const exchanges = (data ?? []).map((row) =>
      GiftExchange.fromPersistence(row as GiftExchangeRow)
    )

    return Result.ok(exchanges)
  }

  /**
   * 새 교환 내역 저장
   */
  async save(exchange: GiftExchange): Promise<Result<void, InfrastructureError>> {
    const row = exchange.toPersistence()

    const { error } = await this.supabase.from(this.tableName).insert(row)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  /**
   * 기존 교환 내역 업데이트
   */
  async update(exchange: GiftExchange): Promise<Result<void, InfrastructureError>> {
    const row = exchange.toPersistence()

    // id와 created_at은 업데이트하지 않음
    const { id, created_at, ...updateData } = row

    const { error } = await this.supabase
      .from(this.tableName)
      .update(updateData)
      .eq('id', exchange.id.value)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  /**
   * 사용자의 교환 내역 개수 조회
   */
  async countByUserId(userId: UserId): Promise<Result<number, InfrastructureError>> {
    const { count, error } = await this.supabase
      .from(this.tableName)
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId.value)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(count ?? 0)
  }
}
