/**
 * SecurityServiceAdapter
 *
 * 보안 서비스를 Clean Architecture Port에 맞게 래핑하는 어댑터
 *
 * Note: 서버 사이드에서 실행되므로 HTTP API 대신 직접 서비스 함수 호출
 */

import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors'
import {
  ISecurityServicePort,
  SecurityCheckRequest,
  SecurityCheckResponse,
} from '@/application/giftshop/ports/ISecurityServicePort'
import {
  performExchangeSecurityCheck,
  logSuspiciousActivity
} from '@/lib/services/securityService'

/**
 * Security Service Adapter 구현
 */
export class SecurityServiceAdapter implements ISecurityServicePort {
  /**
   * 기프트 교환 보안 검증
   * 직접 securityService 함수 호출 (서버 사이드 실행)
   */
  async checkExchange(
    request: SecurityCheckRequest
  ): Promise<Result<SecurityCheckResponse, InfrastructureError>> {
    try {
      const result = await performExchangeSecurityCheck(
        request.userId,
        request.phoneNumber,
        request.amount
      )

      return Result.ok({
        allowed: !result.blocked,
        reason: result.blocked ? result.description : undefined,
        suspicious: result.suspicious,
        severity: result.severity,
      })
    } catch (error) {
      // 에러 발생 시에도 차단으로 처리 (fail-safe)
      console.error('Security check failed:', error)
      return Result.ok({
        allowed: false,
        reason: '보안 검증 서비스 오류',
      })
    }
  }

  /**
   * 보안 이벤트 기록
   * fire-and-forget 방식 (실패해도 무시)
   */
  async logSecurityEvent(
    userId: string,
    eventType: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    try {
      // 직접 로깅 함수 호출
      await logSuspiciousActivity(
        userId,
        eventType,
        'info',
        `Security event: ${eventType}`,
        metadata as Record<string, unknown>
      )
    } catch (error) {
      // 로깅 실패는 무시 (비즈니스 로직에 영향 X)
      console.error('Failed to log security event:', error)
    }
  }
}
