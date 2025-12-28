/**
 * SupabasePaymentRepository
 *
 * Supabase를 사용한 Payment Repository 구현
 */

import { SupabaseClient } from '@supabase/supabase-js'
import { Result } from '@/shared/result'
import { NotFoundError, InfrastructureError } from '@/domain/errors'
import { UserId } from '@/domain/value-objects'
import { Payment, PaymentId, OrderId, PaymentRow, PaymentNotFoundError } from '@/domain/payment'
import { IPaymentRepository } from '@/application/payment/ports/IPaymentRepository'

/**
 * Supabase Payment Repository 구현
 */
export class SupabasePaymentRepository implements IPaymentRepository {
  private readonly tableName = 'payments'

  constructor(private readonly supabase: SupabaseClient) {}

  /**
   * PaymentId로 결제 조회
   */
  async findById(id: PaymentId): Promise<Result<Payment, NotFoundError | InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('*')
      .eq('id', id.value)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.err(new PaymentNotFoundError(id.value))
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data) {
      return Result.err(new PaymentNotFoundError(id.value))
    }

    return Result.ok(Payment.fromPersistence(data as PaymentRow))
  }

  /**
   * OrderId로 결제 조회
   */
  async findByOrderId(orderId: OrderId): Promise<Result<Payment, NotFoundError | InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('*')
      .eq('order_id', orderId.value)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.err(PaymentNotFoundError.byOrderId(orderId.value))
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data) {
      return Result.err(PaymentNotFoundError.byOrderId(orderId.value))
    }

    return Result.ok(Payment.fromPersistence(data as PaymentRow))
  }

  /**
   * 사용자 ID와 주문 ID로 결제 조회
   */
  async findByUserIdAndOrderId(
    userId: UserId,
    orderId: OrderId
  ): Promise<Result<Payment, NotFoundError | InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('*')
      .eq('user_id', userId.value)
      .eq('order_id', orderId.value)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return Result.err(PaymentNotFoundError.byOrderId(orderId.value))
      }
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    if (!data) {
      return Result.err(PaymentNotFoundError.byOrderId(orderId.value))
    }

    return Result.ok(Payment.fromPersistence(data as PaymentRow))
  }

  /**
   * 새 결제 저장
   */
  async save(payment: Payment): Promise<Result<void, InfrastructureError>> {
    const row = payment.toPersistence()

    const { error } = await this.supabase.from(this.tableName).insert(row)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  /**
   * 기존 결제 업데이트
   */
  async update(payment: Payment): Promise<Result<void, InfrastructureError>> {
    const row = payment.toPersistence()

    // id와 created_at은 업데이트하지 않음
    const { id, created_at, ...updateData } = row

    const { error } = await this.supabase
      .from(this.tableName)
      .update(updateData)
      .eq('id', payment.id.value)

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(undefined)
  }

  /**
   * 결제 존재 여부 확인
   */
  async existsByOrderId(orderId: OrderId): Promise<Result<boolean, InfrastructureError>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('id')
      .eq('order_id', orderId.value)
      .maybeSingle()

    if (error) {
      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(data !== null)
  }
}
