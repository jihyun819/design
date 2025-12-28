/**
 * PointServiceAdapter
 *
 * 포인트 서비스를 Clean Architecture Port에 맞게 래핑하는 어댑터
 *
 * Note: 서버 사이드에서 실행되므로 HTTP API 대신 직접 서비스 함수 호출
 */

import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors'
import { InsufficientPointsError } from '@/domain/giftshop'
import {
  IPointServicePort,
  DeductPointsRequest,
  DeductPointsResponse,
  RefundPointsRequest,
  RefundPointsResponse,
  GetBalanceResponse,
} from '@/application/giftshop/ports/IPointServicePort'
import {
  getUserPointBalance,
  deductPointsForGiftExchange,
  grantPoints,
} from '@/lib/services/pointService'

/**
 * Point Service Adapter 구현
 * 직접 서비스 함수 호출 (서버 사이드 실행)
 */
export class PointServiceAdapter implements IPointServicePort {
  /**
   * 포인트 잔액 조회
   */
  async getBalance(userId: string): Promise<Result<GetBalanceResponse, InfrastructureError>> {
    try {
      const result = await getUserPointBalance(userId)

      if (!result.success) {
        return Result.err(new InfrastructureError(result.error || '포인트 잔액 조회 실패'))
      }

      return Result.ok({ balance: result.balance })
    } catch (error) {
      console.error('PointServiceAdapter.getBalance error:', error)
      return Result.err(
        error instanceof Error
          ? new InfrastructureError(error.message, error)
          : new InfrastructureError('포인트 잔액 조회 중 오류 발생')
      )
    }
  }

  /**
   * 포인트 차감
   */
  async deduct(
    request: DeductPointsRequest
  ): Promise<Result<DeductPointsResponse, InsufficientPointsError | InfrastructureError>> {
    try {
      const result = await deductPointsForGiftExchange(
        request.userId,
        request.amount,
        'gifti_exchange', // DB 허용값: gifti_exchange
        'gifti_exchange',
        request.referenceId,
        request.reason,
        { source: 'giftshop' }
      )

      if (!result.success) {
        // 포인트 부족 에러 처리
        if (result.error?.includes('부족')) {
          return Result.err(new InsufficientPointsError(0, request.amount))
        }
        return Result.err(new InfrastructureError(result.error || '포인트 차감 실패'))
      }

      return Result.ok({
        transactionId: result.transaction?.id || '',
        newBalance: result.new_balance || 0,
      })
    } catch (error) {
      console.error('PointServiceAdapter.deduct error:', error)

      // 포인트 부족 에러 처리
      if (error instanceof Error && error.message.includes('부족')) {
        return Result.err(new InsufficientPointsError(0, request.amount))
      }

      return Result.err(
        error instanceof Error
          ? new InfrastructureError(error.message, error)
          : new InfrastructureError('포인트 차감 중 오류 발생')
      )
    }
  }

  /**
   * 포인트 환불
   */
  async refund(
    request: RefundPointsRequest
  ): Promise<Result<RefundPointsResponse, InfrastructureError>> {
    try {
      const result = await grantPoints({
        user_id: request.userId,
        amount: request.amount,
        transaction_type: 'adjustment', // DB 허용값: adjustment (환불용)
        reference_type: 'gifti_exchange',
        reference_id: request.originalTransactionId,
        description: request.reason,
        metadata: { refund: true, original_transaction_id: request.originalTransactionId },
      })

      if (!result.success) {
        return Result.err(new InfrastructureError(result.error || '포인트 환불 실패'))
      }

      return Result.ok({
        transactionId: result.transaction?.id || '',
        newBalance: result.new_balance || 0,
      })
    } catch (error) {
      console.error('PointServiceAdapter.refund error:', error)
      return Result.err(
        error instanceof Error
          ? new InfrastructureError(error.message, error)
          : new InfrastructureError('포인트 환불 중 오류 발생')
      )
    }
  }
}
