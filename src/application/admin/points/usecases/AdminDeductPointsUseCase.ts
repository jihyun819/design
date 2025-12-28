/**
 * AdminDeductPointsUseCase
 *
 * 관리자 포인트 회수 유스케이스
 * 기존 DeductPointsUseCase를 래핑하여 관리자 전용 기능 제공
 */

import { Result } from '@/shared/result'
import { DomainError } from '@/domain/errors/DomainError'
import {
  DeductPointsUseCase,
  DeductPointsOutput,
} from '@/application/points/usecases/DeductPointsUseCase'

/**
 * 관리자 포인트 회수 입력
 */
export interface AdminDeductPointsInput {
  userId: string
  amount: number
  reason: string
  adminId: string
}

/**
 * 관리자 포인트 회수 출력
 */
export interface AdminDeductPointsOutput {
  transactionId: string
  newBalance: number
  amount: number // 음수
}

/**
 * 관리자 포인트 회수 유스케이스
 *
 * 특징:
 * - adjustment 트랜잭션 타입 사용
 * - admin_id를 metadata에 포함
 * - 설명에 [관리자 회수] 접두사 추가
 */
export class AdminDeductPointsUseCase {
  constructor(private readonly baseUseCase: DeductPointsUseCase) {}

  /**
   * 관리자 포인트 회수 실행
   */
  async execute(
    input: AdminDeductPointsInput
  ): Promise<Result<AdminDeductPointsOutput, DomainError>> {
    const result = await this.baseUseCase.execute({
      userId: input.userId,
      amount: input.amount,
      transactionType: 'adjustment',
      referenceType: 'admin_adjustment',
      description: `[관리자 회수] ${input.reason}`,
      metadata: {
        admin_id: input.adminId,
        reason: input.reason,
      },
    })

    if (result.isErr()) {
      return Result.err(result.getError())
    }

    const baseOutput: DeductPointsOutput = result.getValue()
    return Result.ok({
      transactionId: baseOutput.transactionId,
      newBalance: baseOutput.newBalance,
      amount: baseOutput.amount,
    })
  }
}
