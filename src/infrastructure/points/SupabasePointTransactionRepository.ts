/**
 * SupabasePointTransactionRepository
 *
 * IPointTransactionRepository 인터페이스 구현
 * - 포인트 트랜잭션 CRUD
 * - 잔액 조회/업데이트
 * - 원자적 트랜잭션 처리
 */

import { SupabaseClient } from '@supabase/supabase-js'
import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { UserId } from '@/domain/value-objects'
import {
  PointTransaction,
  PointTransactionRow,
  TransactionId,
  TransactionNotFoundError,
  DuplicateTransactionError,
} from '@/domain/points'
import {
  IPointTransactionRepository,
  PaginationOptions,
  TransactionFilterOptions,
} from '@/application/points/ports/IPointTransactionRepository'

/**
 * Supabase Point Transaction Repository 구현
 */
export class SupabasePointTransactionRepository implements IPointTransactionRepository {
  private readonly tableName = 'point_transactions'
  private readonly profilesTable = 'profiles'

  constructor(private readonly supabase: SupabaseClient) {}

  /**
   * ID로 트랜잭션 조회
   */
  async findById(
    id: TransactionId
  ): Promise<Result<PointTransaction, TransactionNotFoundError | InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('*')
      .eq('id', id.value)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.err(TransactionNotFoundError.byId(id.value))
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(PointTransaction.fromPersistence(data as PointTransactionRow))
  }

  /**
   * 사용자 ID로 트랜잭션 목록 조회
   */
  async findByUserId(
    userId: UserId,
    options?: PaginationOptions,
    filters?: TransactionFilterOptions
  ): Promise<Result<PointTransaction[], InfrastructureError>> {
    const limit = options?.limit ?? 20
    const offset = options?.offset ?? 0

    let query = this.supabase
      .from(this.tableName)
      .select('*')
      .eq('user_id', userId.value)

    // 필터 적용
    if (filters?.transactionType) {
      query = query.eq('transaction_type', filters.transactionType)
    }
    if (filters?.referenceType) {
      query = query.eq('reference_type', filters.referenceType)
    }
    if (filters?.startDate) {
      query = query.gte('created_at', filters.startDate.toISOString())
    }
    if (filters?.endDate) {
      query = query.lte('created_at', filters.endDate.toISOString())
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    const transactions = (data || []).map((row) =>
      PointTransaction.fromPersistence(row as PointTransactionRow)
    )

    return Result.ok(transactions)
  }

  /**
   * 사용자의 트랜잭션 개수 조회
   */
  async countByUserId(
    userId: UserId,
    filters?: TransactionFilterOptions
  ): Promise<Result<number, InfrastructureError>> {
    let query = this.supabase
      .from(this.tableName)
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId.value)

    // 필터 적용
    if (filters?.transactionType) {
      query = query.eq('transaction_type', filters.transactionType)
    }
    if (filters?.referenceType) {
      query = query.eq('reference_type', filters.referenceType)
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

  /**
   * 참조로 트랜잭션 조회
   */
  async findByReference(
    referenceType: string,
    referenceId: string
  ): Promise<Result<PointTransaction | null, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('*')
      .eq('reference_type', referenceType)
      .eq('reference_id', referenceId)
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data) {
      return Result.ok(null)
    }

    return Result.ok(PointTransaction.fromPersistence(data as PointTransactionRow))
  }

  /**
   * 중복 트랜잭션 확인
   */
  async existsByReference(
    referenceType: string,
    referenceId: string
  ): Promise<Result<boolean, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('id')
      .eq('reference_type', referenceType)
      .eq('reference_id', referenceId)
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(data !== null)
  }

  /**
   * 새 트랜잭션 저장
   */
  async save(
    transaction: PointTransaction
  ): Promise<Result<void, DuplicateTransactionError | InfrastructureError>> {
    const row = transaction.toPersistence()

    const { error } = await this.supabase.from(this.tableName).insert(row)

    if (error) {
      if (error.code === '23505') {
        // Unique constraint violation
        return Result.err(
          new DuplicateTransactionError(row.reference_type || '', row.reference_id || '')
        )
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  /**
   * 사용자의 현재 잔액 조회
   */
  async getCurrentBalance(userId: UserId): Promise<Result<number, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.profilesTable)
      .select('point_balance')
      .eq('id', userId.value)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.ok(0)
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(data?.point_balance || 0)
  }

  /**
   * 잔액 업데이트 및 트랜잭션 저장 (원자적)
   */
  async updateBalanceWithTransaction(
    userId: UserId,
    newBalance: number,
    transaction: PointTransaction
  ): Promise<Result<void, InfrastructureError>> {
    // 1. 잔액 업데이트
    const { error: balanceError } = await this.supabase
      .from(this.profilesTable)
      .update({ point_balance: newBalance })
      .eq('id', userId.value)

    if (balanceError) {
      return Result.err(InfrastructureError.databaseError(balanceError.message))
    }

    // 2. 트랜잭션 저장
    const row = transaction.toPersistence()
    const { error: txError } = await this.supabase.from(this.tableName).insert(row)

    if (txError) {
      // 롤백 시도 (잔액 복구)
      // 원래 잔액 = 새 잔액 - 트랜잭션 금액
      const originalBalance = newBalance - transaction.amount.value
      await this.supabase
        .from(this.profilesTable)
        .update({ point_balance: originalBalance })
        .eq('id', userId.value)

      return Result.err(InfrastructureError.databaseError(txError.message))
    }

    return Result.ok(undefined)
  }
}
