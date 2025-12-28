/**
 * AdminGrantPointsUseCase
 *
 * 관리자 포인트 지급 유스케이스
 * 기존 GrantPointsUseCase를 래핑하여 관리자 전용 기능 제공
 */

import { Result } from '@/shared/result'
import { DomainError } from '@/domain/errors/DomainError'
import {
  GrantPointsUseCase,
  GrantPointsOutput,
} from '@/application/points/usecases/GrantPointsUseCase'

/**
 * 관리자 포인트 지급 입력
 */
export interface AdminGrantPointsInput {
  userId: string
  amount: number
  reason: string
  adminId: string
}

/**
 * 관리자 포인트 지급 출력
 */
export interface AdminGrantPointsOutput {
  transactionId: string
  newBalance: number
  amount: number
}

/**
 * 관리자 포인트 지급 유스케이스
 *
 * 특징:
 * - 중복 체크 스킵 (관리자는 동일 사용자에게 여러 번 지급 가능)
 * - admin_id를 metadata에 포함
 * - 설명에 [관리자 지급] 접두사 추가
 */
export class AdminGrantPointsUseCase {
  constructor(private readonly baseUseCase: GrantPointsUseCase) {}

  /**
   * 관리자 포인트 지급 실행
   */
  async execute(
    input: AdminGrantPointsInput
  ): Promise<Result<AdminGrantPointsOutput, DomainError>> {
    const result = await this.baseUseCase.execute({
      userId: input.userId,
      amount: input.amount,
      transactionType: 'admin_grant',
      description: `[관리자 지급] ${input.reason}`,
      metadata: {
        admin_id: input.adminId,
        reason: input.reason,
      },
      skipDuplicateCheck: true,
    })

    if (result.isErr()) {
      return Result.err(result.getError())
    }

    const baseOutput: GrantPointsOutput = result.getValue()
    return Result.ok({
      transactionId: baseOutput.transactionId,
      newBalance: baseOutput.newBalance,
      amount: baseOutput.amount,
    })
  }
}
