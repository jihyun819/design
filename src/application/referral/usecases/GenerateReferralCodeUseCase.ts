/**
 * GenerateReferralCodeUseCase
 *
 * 사용자의 고유 레퍼럴 코드 생성/조회
 * - 이미 있으면 기존 코드 반환
 * - 없으면 새로 생성
 */

import { Result } from '@/shared/result'
import { UserId } from '@/domain/value-objects'
import { Referral, ReferralCode } from '@/domain/referral'
import { ReferralError } from '@/domain/referral/errors'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { IReferralRepository } from '../ports'

export interface GenerateReferralCodeInput {
  userId: string
}

export interface GenerateReferralCodeOutput {
  code: string
  shareUrl: string
  isNew: boolean
}

export class GenerateReferralCodeUseCase {
  constructor(
    private readonly referralRepository: IReferralRepository,
    private readonly baseUrl: string
  ) {}

  async execute(input: GenerateReferralCodeInput): Promise<Result<GenerateReferralCodeOutput, ReferralError | InfrastructureError>> {
    // 1. 정책 확인
    const policyResult = await this.referralRepository.getReferralPolicy()
    if (policyResult.isErr()) {
      return Result.err(policyResult.getError())
    }

    const policy = policyResult.getValue()
    if (!policy.enabled) {
      return Result.err(ReferralError.disabled())
    }

    // 2. 기존 레퍼럴 코드 확인
    const existingResult = await this.referralRepository.findReferralByReferrer(input.userId)
    if (existingResult.isErr()) {
      return Result.err(existingResult.getError())
    }

    const existing = existingResult.getValue()
    if (existing) {
      // 기존 코드 반환
      return Result.ok({
        code: existing.referralCode.value,
        shareUrl: this.buildShareUrl(existing.referralCode.value),
        isNew: false,
      })
    }

    // 3. 새 레퍼럴 코드 생성
    const userIdVo = UserId.fromTrustedSource(input.userId)
    const referralCode = ReferralCode.generate()

    const referralResult = Referral.create({
      referrerId: userIdVo,
      referralCode,
    })

    if (referralResult.isErr()) {
      return Result.err(new InfrastructureError(referralResult.getError().message))
    }

    const referral = referralResult.getValue()

    // 4. 저장
    const saveResult = await this.referralRepository.saveReferral(referral)
    if (saveResult.isErr()) {
      return Result.err(saveResult.getError())
    }

    return Result.ok({
      code: referral.referralCode.value,
      shareUrl: this.buildShareUrl(referral.referralCode.value),
      isNew: true,
    })
  }

  private buildShareUrl(code: string): string {
    return `${this.baseUrl}?ref=${code.toLowerCase()}`
  }
}
