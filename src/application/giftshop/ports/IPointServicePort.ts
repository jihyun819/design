/**
 * Point Service Port Interface
 *
 * 기존 포인트 서비스를 래핑하는 포트
 * Clean Architecture에서 외부 서비스 의존성 역전을 위해 사용
 */

import { Result } from '@/shared/result'
import { InsufficientPointsError } from '@/domain/giftshop'
import { InfrastructureError } from '@/domain/errors'

/**
 * 포인트 차감 요청
 */
export interface DeductPointsRequest {
  userId: string
  amount: number
  reason: string // 차감 사유 (예: "기프티콘 교환")
  referenceId?: string // 참조 ID (교환 ID 등)
}

/**
 * 포인트 차감 응답
 */
export interface DeductPointsResponse {
  transactionId: string
  newBalance: number
}

/**
 * 포인트 환불 요청
 */
export interface RefundPointsRequest {
  userId: string
  amount: number
  originalTransactionId: string
  reason: string
}

/**
 * 포인트 환불 응답
 */
export interface RefundPointsResponse {
  transactionId: string
  newBalance: number
}

/**
 * 포인트 잔액 조회 응답
 */
export interface GetBalanceResponse {
  balance: number
}

/**
 * Point Service Port 인터페이스
 */
export interface IPointServicePort {
  /**
   * 사용자 포인트 잔액 조회
   * @param userId 사용자 ID
   */
  getBalance(userId: string): Promise<Result<GetBalanceResponse, InfrastructureError>>

  /**
   * 포인트 차감
   * @param request 차감 요청 정보
   */
  deduct(
    request: DeductPointsRequest
  ): Promise<Result<DeductPointsResponse, InsufficientPointsError | InfrastructureError>>

  /**
   * 포인트 환불 (차감 취소)
   * @param request 환불 요청 정보
   */
  refund(request: RefundPointsRequest): Promise<Result<RefundPointsResponse, InfrastructureError>>
}
