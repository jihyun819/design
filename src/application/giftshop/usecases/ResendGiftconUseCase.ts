/**
 * ResendGiftconUseCase
 *
 * 기프티콘 재발송 유스케이스
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors'
import { UserId, PhoneNumber } from '@/domain/value-objects'
import { ExchangeId, ExchangeNotFoundError, GiftishowApiError } from '@/domain/giftshop'
import { IGiftExchangeRepository } from '../ports/IGiftExchangeRepository'
import { IGiftishowGateway } from '../ports/IGiftishowGateway'

/**
 * 재발송 입력
 */
export interface ResendGiftconInput {
  userId: string
  exchangeId: string
  phoneNumber?: string // 새 전화번호 (선택)
}

/**
 * 재발송 출력
 */
export interface ResendGiftconOutput {
  success: boolean
  trId: string
}

/**
 * 기프티콘 재발송 유스케이스
 */
export class ResendGiftconUseCase {
  constructor(
    private readonly repository: IGiftExchangeRepository,
    private readonly giftishowGateway: IGiftishowGateway
  ) {}

  /**
   * 재발송 실행
   */
  async execute(
    input: ResendGiftconInput
  ): Promise<
    Result<ResendGiftconOutput, ValidationError | ExchangeNotFoundError | GiftishowApiError | DomainError>
  > {
    // 1. ExchangeId 생성
    const exchangeIdResult = ExchangeId.create(input.exchangeId)
    if (exchangeIdResult.isErr()) {
      return Result.err(exchangeIdResult.getError())
    }
    const exchangeId = exchangeIdResult.getValue()

    // 2. 교환 내역 조회
    const exchangeResult = await this.repository.findById(exchangeId)
    if (exchangeResult.isErr()) {
      return Result.err(exchangeResult.getError())
    }
    const exchange = exchangeResult.getValue()

    // 3. 소유자 확인
    const userIdResult = UserId.create(input.userId)
    if (userIdResult.isErr()) {
      return Result.err(userIdResult.getError())
    }
    if (!exchange.userId.equals(userIdResult.getValue())) {
      return Result.err(new ExchangeNotFoundError(input.exchangeId))
    }

    // 4. 완료된 교환만 재발송 가능
    if (!exchange.isComplete()) {
      return Result.err(
        ValidationError.invalidField('교환 상태', '완료된 교환만 재발송할 수 있습니다')
      )
    }

    // 5. 기프티쇼 응답에서 trId 확인
    const giftishowResponse = exchange.giftishowResponse
    if (!giftishowResponse?.trId) {
      return Result.err(
        ValidationError.invalidField('기프티쇼 응답', '재발송에 필요한 정보가 없습니다')
      )
    }

    // 6. 전화번호 결정 (새 번호 또는 기존 번호)
    let phoneNumber: string
    if (input.phoneNumber) {
      const phoneResult = PhoneNumber.create(input.phoneNumber)
      if (phoneResult.isErr()) {
        return Result.err(phoneResult.getError())
      }
      phoneNumber = phoneResult.getValue().value
    } else {
      phoneNumber = exchange.phoneNumber.value
    }

    // 7. 기프티쇼 재발송 API 호출
    const resendResult = await this.giftishowGateway.resendGifticon({
      trId: giftishowResponse.trId as string,
      phoneNumber,
    })

    if (resendResult.isErr()) {
      return Result.err(resendResult.getError())
    }

    const resendResponse = resendResult.getValue()

    return Result.ok({
      success: resendResponse.success,
      trId: resendResponse.trId,
    })
  }
}
