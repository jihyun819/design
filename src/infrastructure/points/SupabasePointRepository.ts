/**
 * SupabasePointRepository
 *
 * Supabase를 사용한 Point Repository 구현
 * - 포인트 트랜잭션 CRUD
 * - 잔액 조회/업데이트
 * - 원자적 트랜잭션 처리 (RPC)
 */

import { SupabaseClient } from '@supabase/supabase-js'
import { Result } from '@/shared/result'
import { DomainError, InfrastructureError } from '@/domain/errors'
import { UserId } from '@/domain/value-objects'
import { Money } from '@/domain/value-objects/Money'
import {
  PointTransaction,
  PointTransactionRow,
  TransactionId,
  TransactionNotFoundError,
} from '@/domain/points'
import {
  IPointRepository,
  PointBalance,
  CreatePointTransactionDTO,
  PointTransactionType,
  PointTransaction as IPointTransaction,
} from '@/application/ports/repositories/IPointRepository'
import { PaginatedResult, PaginationOptions } from '@/application/ports/repositories/IRepository'
import { IUnitOfWork } from '../shared/UnitOfWork'
import { createPaginatedResult } from '../shared/BaseSupabaseRepository'

/**
 * RPC 응답 타입
 */
interface AtomicPointUpdateResult {
  transaction_id: string
  new_balance: number
  balance_after: number
}

/**
 * Supabase Point Repository 구현
 */
export class SupabasePointRepository implements IPointRepository {
  private readonly tableName = 'point_transactions'
  private readonly profilesTable = 'profiles'

  constructor(
    private readonly supabase: SupabaseClient,
    private readonly unitOfWork?: IUnitOfWork
  ) {}

  // ========== IRepository Implementation ==========

  async findById(id: UserId): Promise<Result<PointBalance | null, DomainError>> {
    const { data, error } = await this.supabase
      .from(this.profilesTable)
      .select('id, point_balance, updated_at')
      .eq('id', id.value)
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data) {
      return Result.ok(null)
    }

    return Result.ok({
      userId: id,
      balance: Money.fromTrustedSource(data.point_balance || 0),
      updatedAt: new Date(data.updated_at || Date.now()),
    })
  }

  async save(entity: PointBalance): Promise<Result<PointBalance, DomainError>> {
    const { error } = await this.supabase
      .from(this.profilesTable)
      .update({ point_balance: entity.balance.amount })
      .eq('id', entity.userId.value)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(entity)
  }

  async delete(id: UserId): Promise<Result<void, DomainError>> {
    const { error } = await this.supabase
      .from(this.profilesTable)
      .update({ point_balance: 0 })
      .eq('id', id.value)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  async exists(id: UserId): Promise<Result<boolean, DomainError>> {
    const { data, error } = await this.supabase
      .from(this.profilesTable)
      .select('id')
      .eq('id', id.value)
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(data !== null)
  }

  // ========== IPointRepository Implementation ==========

  async getBalance(userId: UserId): Promise<Result<Money, DomainError>> {
    const { data, error } = await this.supabase
      .from(this.profilesTable)
      .select('point_balance')
      .eq('id', userId.value)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.ok(Money.zero())
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(Money.fromTrustedSource(data.point_balance || 0))
  }

  async addTransaction(
    transaction: CreatePointTransactionDTO
  ): Promise<Result<IPointTransaction, DomainError>> {
    if (this.unitOfWork) {
      return this.addTransactionAtomic(transaction)
    }
    return this.addTransactionLegacy(transaction)
  }

  private async addTransactionAtomic(
    transaction: CreatePointTransactionDTO
  ): Promise<Result<IPointTransaction, DomainError>> {
    const result = await this.unitOfWork!.executeRpc<
      Record<string, unknown>,
      AtomicPointUpdateResult
    >('atomic_point_update', {
      p_user_id: transaction.userId.value,
      p_amount: transaction.amount.amount,
      p_transaction_type: transaction.transactionType,
      p_reference_type: transaction.referenceType ?? null,
      p_reference_id: transaction.referenceId ?? null,
      p_description: transaction.description,
      p_metadata: transaction.metadata ?? null,
    })

    if (result.isErr()) {
      return Result.err(result.getError())
    }

    const rpcResult = result.getValue()

    return Result.ok({
      id: rpcResult.transaction_id,
      userId: transaction.userId,
      amount: transaction.amount,
      balanceAfter: Money.fromTrustedSource(rpcResult.balance_after),
      transactionType: transaction.transactionType,
      referenceType: transaction.referenceType,
      referenceId: transaction.referenceId,
      description: transaction.description,
      metadata: transaction.metadata,
      createdAt: new Date(),
    })
  }

  private async addTransactionLegacy(
    transaction: CreatePointTransactionDTO
  ): Promise<Result<IPointTransaction, DomainError>> {
    const balanceResult = await this.getBalance(transaction.userId)
    if (balanceResult.isErr()) {
      return Result.err(balanceResult.getError())
    }

    const currentBalance = balanceResult.getValue().amount
    const newBalance = currentBalance + transaction.amount.amount
    const balanceAfter = Math.max(0, newBalance)

    if (transaction.amount.amount < 0 && newBalance < 0) {
      return Result.err(
        InfrastructureError.businessError(
          `포인트가 부족합니다. 보유: ${currentBalance}, 필요: ${Math.abs(transaction.amount.amount)}`
        )
      )
    }

    const txId = crypto.randomUUID()
    const now = new Date()

    const { error: balanceError } = await this.supabase
      .from(this.profilesTable)
      .update({ point_balance: balanceAfter })
      .eq('id', transaction.userId.value)

    if (balanceError) {
      return Result.err(InfrastructureError.databaseError(balanceError.message))
    }

    const row: PointTransactionRow = {
      id: txId,
      user_id: transaction.userId.value,
      amount: transaction.amount.amount,
      balance_after: balanceAfter,
      transaction_type: transaction.transactionType,
      reference_type: transaction.referenceType ?? null,
      reference_id: transaction.referenceId ?? null,
      description: transaction.description,
      metadata: transaction.metadata ?? null,
      created_at: now.toISOString(),
    }

    const { error: txError } = await this.supabase
      .from(this.tableName)
      .insert(row)

    if (txError) {
      await this.supabase
        .from(this.profilesTable)
        .update({ point_balance: currentBalance })
        .eq('id', transaction.userId.value)

      return Result.err(InfrastructureError.databaseError(txError.message))
    }

    return Result.ok({
      id: txId,
      userId: transaction.userId,
      amount: transaction.amount,
      balanceAfter: Money.fromTrustedSource(balanceAfter),
      transactionType: transaction.transactionType,
      referenceType: transaction.referenceType,
      referenceId: transaction.referenceId,
      description: transaction.description,
      metadata: transaction.metadata,
      createdAt: now,
    })
  }

  async getTransactions(
    userId: UserId,
    options?: PaginationOptions
  ): Promise<Result<PaginatedResult<IPointTransaction>, DomainError>> {
    const page = options?.page ?? 1
    const pageSize = options?.pageSize ?? 20
    const offset = (page - 1) * pageSize

    const { count, error: countError } = await this.supabase
      .from(this.tableName)
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId.value)

    if (countError) {
      return Result.err(InfrastructureError.databaseError(countError.message))
    }

    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('*')
      .eq('user_id', userId.value)
      .order('created_at', { ascending: false })
      .range(offset, offset + pageSize - 1)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    const items = (data || []).map((row) => this.toInterface(row as PointTransactionRow))

    return Result.ok(createPaginatedResult(items, count || 0, page, pageSize))
  }

  async sumTransactionsSince(
    userId: UserId,
    transactionType: PointTransactionType,
    since: Date
  ): Promise<Result<Money, DomainError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('amount')
      .eq('user_id', userId.value)
      .eq('transaction_type', transactionType)
      .gte('created_at', since.toISOString())

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    const sum = (data || []).reduce((acc, row) => acc + (row.amount || 0), 0)
    return Result.ok(Money.fromTrustedSource(sum))
  }

  async countTransactionsSince(
    userId: UserId,
    transactionType: PointTransactionType,
    since: Date
  ): Promise<Result<number, DomainError>> {
    const { count, error } = await this.supabase
      .from(this.tableName)
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId.value)
      .eq('transaction_type', transactionType)
      .gte('created_at', since.toISOString())

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(count || 0)
  }

  // ========== Additional Methods ==========

  async findTransactionById(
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

  async findByReference(
    userId: UserId,
    referenceType: string,
    referenceId: string
  ): Promise<Result<PointTransaction | null, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('*')
      .eq('user_id', userId.value)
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

  async existsByReference(
    userId: UserId,
    referenceType: string,
    referenceId: string
  ): Promise<Result<boolean, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('id')
      .eq('user_id', userId.value)
      .eq('reference_type', referenceType)
      .eq('reference_id', referenceId)
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(data !== null)
  }

  // ========== Private Helpers ==========

  private toInterface(row: PointTransactionRow): IPointTransaction {
    return {
      id: row.id,
      userId: UserId.fromTrustedSource(row.user_id),
      amount: Money.fromTrustedSource(row.amount),
      balanceAfter: Money.fromTrustedSource(row.balance_after),
      transactionType: row.transaction_type as PointTransactionType,
      referenceType: row.reference_type ?? undefined,
      referenceId: row.reference_id ?? undefined,
      description: row.description,
      metadata: row.metadata ?? undefined,
      createdAt: new Date(row.created_at),
    }
  }
}
