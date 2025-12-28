/**
 * Payment Repository Interface
 *
 * 결제 도메인의 Repository 인터페이스
 * 결제 영속성 연산 정의
 */

import { Result } from '@/shared/result'
import { NotFoundError, InfrastructureError } from '@/domain/errors'
import { UserId } from '@/domain/value-objects/UserId'
import { Payment, PaymentId, OrderId } from '@/domain/payment'

/**
 * Payment Repository 인터페이스
 */
export interface IPaymentRepository {
  /**
   * PaymentId로 결제 조회
   * @param id 결제 ID
   */
  findById(id: PaymentId): Promise<Result<Payment, NotFoundError | InfrastructureError>>

  /**
   * OrderId로 결제 조회
   * @param orderId 주문 ID
   */
  findByOrderId(orderId: OrderId): Promise<Result<Payment, NotFoundError | InfrastructureError>>

  /**
   * 사용자 ID와 주문 ID로 결제 조회
   * @param userId 사용자 ID
   * @param orderId 주문 ID
   */
  findByUserIdAndOrderId(
    userId: UserId,
    orderId: OrderId
  ): Promise<Result<Payment, NotFoundError | InfrastructureError>>

  /**
   * 새 결제 저장
   * @param payment 저장할 결제 엔티티
   */
  save(payment: Payment): Promise<Result<void, InfrastructureError>>

  /**
   * 기존 결제 업데이트
   * @param payment 업데이트할 결제 엔티티
   */
  update(payment: Payment): Promise<Result<void, InfrastructureError>>

  /**
   * 결제 존재 여부 확인
   * @param orderId 주문 ID
   */
  existsByOrderId(orderId: OrderId): Promise<Result<boolean, InfrastructureError>>
}
