/**
 * ApplyReferralCodeUseCase
 *
 * 레퍼럴 코드 적용 (피초대자가 가입/로그인 시)
 * - 레퍼럴 코드 검증
 * - 할인 토큰 생성
 * - 레퍼럴 상태 업데이트
 */

import { Result } from '@/shared/result'
import { UserId } from '@/domain/value-objects'
import { ReferralCode, ReferralStatus, DiscountToken, DiscountTokenType } from '@/domain/referral'
import { ReferralError } from '@/domain/referral/errors'
import { InfrastructureError, ValidationError } from '@/domain/errors/DomainError'
import { IReferralRepository } from '../ports'

export interface ApplyReferralCodeInput {
  userId: string     // 피초대자 ID
  code: string       // 레퍼럴 코드
}

export interface ApplyReferralCodeOutput {
  discountAmount: number
  expiresAt: Date
  referralId: string
}

export class ApplyReferralCodeUseCase {
  constructor(private readonly referralRepository: IReferralRepository) {}

  async execute(input: ApplyReferralCodeInput): Promise<Result<ApplyReferralCodeOutput, ReferralError | InfrastructureError | ValidationError>> {
    // 1. 정책 확인
    const policyResult = await this.referralRepository.getReferralPolicy()
    if (policyResult.isErr()) {
      return Result.err(policyResult.getError())
    }

    const policy = policyResult.getValue()
    if (!policy.enabled) {
      return Result.err(ReferralError.disabled())
    }

    // 2. 이미 다른 레퍼럴로 가입했는지 확인
    const existingRefereeResult = await this.referralRepository.findReferralByReferee(input.userId)
    if (existingRefereeResult.isErr()) {
      return Result.err(existingRefereeResult.getError())
    }

    if (existingRefereeResult.getValue()) {
      return Result.err(ReferralError.alreadyHasReferrer())
    }

    // 3. 레퍼럴 코드 검증
    const codeResult = ReferralCode.create(input.code)
    if (codeResult.isErr()) {
      return Result.err(ReferralError.invalidCode())
    }

    const code = codeResult.getValue()

    // 4. 레퍼럴 조회
    const referralResult = await this.referralRepository.findReferralByCode(code.value)
    if (referralResult.isErr()) {
      return Result.err(referralResult.getError())
    }

    const referral = referralResult.getValue()
    if (!referral) {
      return Result.err(ReferralError.codeNotFound(code.value))
    }

    // 5. 상태 검증
    if (referral.status !== ReferralStatus.PENDING) {
      return Result.err(ReferralError.alreadyUsed())
    }

    // 6. 자기 자신 초대 확인
    const userIdVo = UserId.fromTrustedSource(input.userId)
    if (referral.isSelfReferral(userIdVo)) {
      return Result.err(ReferralError.selfReferral())
    }

    // 7. 레퍼럴 활성화
    referral.activate(userIdVo, policy.discountValidityHours)

    // 8. 할인 토큰 생성
    const tokenResult = DiscountToken.createForReferral(
      userIdVo,
      referral.id,
      policy.inviteeDiscount,
      referral.expiresAt!
    )

    if (tokenResult.isErr()) {
      return Result.err(tokenResult.getError())
    }

    const token = tokenResult.getValue()

    // 9. 저장
    const updateResult = await this.referralRepository.updateReferral(referral)
    if (updateResult.isErr()) {
      return Result.err(updateResult.getError())
    }

    const saveTokenResult = await this.referralRepository.saveDiscountToken(token)
    if (saveTokenResult.isErr()) {
      return Result.err(saveTokenResult.getError())
    }

    return Result.ok({
      discountAmount: policy.inviteeDiscount,
      expiresAt: referral.expiresAt!,
      referralId: referral.id,
    })
  }
}
