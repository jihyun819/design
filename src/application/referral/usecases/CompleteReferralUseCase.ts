/**
 * CompleteReferralUseCase
 *
 * 레퍼럴 완료 처리 (피초대자 첫 구매 시)
 * - 할인 토큰 사용 처리
 * - 초대자에게 포인트 지급
 * - 레퍼럴 상태 완료로 변경
 */

import { Result } from '@/shared/result'
import { ReferralStatus } from '@/domain/referral'
import { ReferralError } from '@/domain/referral/errors'
import { InfrastructureError } from '@/domain/errors/DomainError'
import { TransactionTypeValue } from '@/domain/points'
import { IReferralRepository } from '../ports'

// 포인트 지급을 위한 인터페이스
export interface IPointsService {
  grantPoints(input: {
    userId: string
    amount: number
    transactionType: TransactionTypeValue
    referenceType: string
    referenceId: string
    description: string
  }): Promise<Result<{ transactionId: string }, InfrastructureError>>
}

export interface CompleteReferralInput {
  paymentId: string
  discountTokenId: string
  discountAmountApplied: number
}

export interface CompleteReferralOutput {
  referralId: string
  inviterPointsGranted: number
  inviterUserId: string
}

export class CompleteReferralUseCase {
  constructor(
    private readonly referralRepository: IReferralRepository,
    private readonly pointsService: IPointsService
  ) {}

  async execute(input: CompleteReferralInput): Promise<Result<CompleteReferralOutput, ReferralError | InfrastructureError>> {
    // 1. 할인 토큰 조회
    const tokenResult = await this.referralRepository.findDiscountTokenById(input.discountTokenId)
    if (tokenResult.isErr()) {
      return Result.err(tokenResult.getError())
    }

    const token = tokenResult.getValue()
    if (!token) {
      return Result.err(ReferralError.tokenNotFound())
    }

    // 2. 토큰 사용 처리
    if (token.isUsed) {
      return Result.err(ReferralError.tokenAlreadyUsed())
    }

    token.markAsUsed(input.paymentId)

    const updateTokenResult = await this.referralRepository.updateDiscountToken(token)
    if (updateTokenResult.isErr()) {
      return Result.err(updateTokenResult.getError())
    }

    // 3. 레퍼럴 조회
    if (!token.referralId) {
      // 프로모션 쿠폰 등 레퍼럴이 아닌 경우
      return Result.ok({
        referralId: '',
        inviterPointsGranted: 0,
        inviterUserId: '',
      })
    }

    const referralResult = await this.referralRepository.findReferralById(token.referralId)
    if (referralResult.isErr()) {
      return Result.err(referralResult.getError())
    }

    const referral = referralResult.getValue()
    if (!referral) {
      return Result.err(ReferralError.codeNotFound(''))
    }

    // 4. 레퍼럴 상태 확인
    if (referral.status !== ReferralStatus.ACTIVE) {
      // 이미 완료되었거나 만료됨
      return Result.ok({
        referralId: referral.id,
        inviterPointsGranted: 0,
        inviterUserId: referral.referrerId.value,
      })
    }

    // 5. 정책 조회
    const policyResult = await this.referralRepository.getReferralPolicy()
    if (policyResult.isErr()) {
      return Result.err(policyResult.getError())
    }

    const policy = policyResult.getValue()

    // 6. 초대자에게 포인트 지급
    const pointsResult = await this.pointsService.grantPoints({
      userId: referral.referrerId.value,
      amount: policy.inviterPoints,
      transactionType: TransactionTypeValue.REFERRAL,
      referenceType: 'referral',
      referenceId: referral.id,
      description: `친구 초대 보상 (${referral.refereeId?.value.slice(0, 8)}...)`,
    })

    if (pointsResult.isErr()) {
      return Result.err(pointsResult.getError())
    }

    const { transactionId } = pointsResult.getValue()

    // 7. 레퍼럴 완료 처리
    referral.complete(
      input.paymentId,
      input.discountAmountApplied,
      policy.inviterPoints,
      transactionId
    )

    const updateReferralResult = await this.referralRepository.updateReferral(referral)
    if (updateReferralResult.isErr()) {
      return Result.err(updateReferralResult.getError())
    }

    return Result.ok({
      referralId: referral.id,
      inviterPointsGranted: policy.inviterPoints,
      inviterUserId: referral.referrerId.value,
    })
  }
}
