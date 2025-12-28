/**
 * Security Service Port Interface
 *
 * 기존 보안 서비스를 래핑하는 포트
 * 기프트 교환 시 보안 정책 검증에 사용
 */

import { Result } from '@/shared/result'
import { SecurityBlockedError } from '@/domain/giftshop'
import { InfrastructureError } from '@/domain/errors'

/**
 * 보안 검증 요청
 */
export interface SecurityCheckRequest {
  userId: string
  phoneNumber: string
  amount: number // 교환 포인트
  goodsCode: string
}

/**
 * 보안 검증 응답
 */
export interface SecurityCheckResponse {
  allowed: boolean
  reason?: string // 차단 사유 (차단 시)
  riskScore?: number // 위험 점수 (0-100)
}

/**
 * Security Service Port 인터페이스
 */
export interface ISecurityServicePort {
  /**
   * 기프트 교환 보안 검증
   *
   * 검증 항목:
   * - 일일 교환 한도 초과 여부
   * - 동일 번호 반복 교환 패턴 감지
   * - 의심스러운 활동 패턴 감지
   *
   * @param request 검증 요청 정보
   */
  checkExchange(
    request: SecurityCheckRequest
  ): Promise<Result<SecurityCheckResponse, InfrastructureError>>

  /**
   * 보안 이벤트 기록
   * @param userId 사용자 ID
   * @param eventType 이벤트 타입
   * @param metadata 메타데이터
   */
  logSecurityEvent(
    userId: string,
    eventType: string,
    metadata?: Record<string, unknown>
  ): Promise<void>
}
