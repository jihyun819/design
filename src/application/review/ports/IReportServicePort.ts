/**
 * IReportServicePort
 *
 * 보고서 서비스 포트 (리뷰 도메인에서 보고서 정보 조회)
 */

import { Result } from '@/shared/result'
import { InfrastructureError, NotFoundError } from '@/domain/errors/DomainError'

/**
 * 보고서 상태
 */
export type ReportStatus = 'pending' | 'processing' | 'completed' | 'failed'

/**
 * 보고서 정보
 */
export interface ReportInfo {
  id: string
  userId: string
  status: ReportStatus
  categoryId: string
  categoryName: string
  createdAt: Date
}

/**
 * 보고서 서비스 포트
 */
export interface IReportServicePort {
  /**
   * 보고서 조회
   */
  getReport(reportId: string): Promise<Result<ReportInfo, NotFoundError | InfrastructureError>>

  /**
   * 보고서 소유자 확인
   */
  isOwner(reportId: string, userId: string): Promise<Result<boolean, InfrastructureError>>

  /**
   * 보고서 상태 확인
   */
  getStatus(reportId: string): Promise<Result<ReportStatus, NotFoundError | InfrastructureError>>

  /**
   * 리뷰 작성 가능 여부 (완료된 보고서인지)
   */
  canReview(reportId: string, userId: string): Promise<Result<boolean, InfrastructureError>>
}
