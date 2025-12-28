/**
 * GetAvailableDiscountUseCase
 *
 * 사용자의 사용 가능한 할인 토큰 조회
 */

import { Result } from '@/shared/result'
import { DiscountToken } from '@/domain/referral'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { IReferralRepository } from '../ports'

export interface GetAvailableDiscountInput {
  userId: string
}

export interface GetAvailableDiscountOutput {
  hasDiscount: boolean
  token: DiscountToken | null
}

export class GetAvailableDiscountUseCase {
  constructor(private readonly referralRepository: IReferralRepository) {}

  async execute(input: GetAvailableDiscountInput): Promise<Result<GetAvailableDiscountOutput, InfrastructureError>> {
    const tokenResult = await this.referralRepository.findActiveDiscountToken(input.userId)
    if (tokenResult.isErr()) {
      return Result.err(tokenResult.getError())
    }

    const token = tokenResult.getValue()

    if (!token || !token.canUse()) {
      return Result.ok({
        hasDiscount: false,
        token: null,
      })
    }

    return Result.ok({
      hasDiscount: true,
      token,
    })
  }
}
