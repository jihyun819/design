/**
 * GetReferralHistoryUseCase
 *
 * 사용자의 초대 내역 조회
 */

import { Result } from '@/shared/result'
import { Referral } from '@/domain/referral'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { IReferralRepository } from '../ports'
import { ReferralStats } from '@/types/referral'

export interface GetReferralHistoryInput {
  userId: string
}

export interface GetReferralHistoryOutput {
  referrals: Referral[]
  stats: ReferralStats
}

export class GetReferralHistoryUseCase {
  constructor(private readonly referralRepository: IReferralRepository) {}

  async execute(input: GetReferralHistoryInput): Promise<Result<GetReferralHistoryOutput, InfrastructureError>> {
    // 1. 초대 내역 조회
    const referralsResult = await this.referralRepository.findReferralsByReferrer(input.userId)
    if (referralsResult.isErr()) {
      return Result.err(referralsResult.getError())
    }

    // 2. 통계 조회
    const statsResult = await this.referralRepository.getUserReferralStats(input.userId)
    if (statsResult.isErr()) {
      return Result.err(statsResult.getError())
    }

    return Result.ok({
      referrals: referralsResult.getValue(),
      stats: statsResult.getValue(),
    })
  }
}
