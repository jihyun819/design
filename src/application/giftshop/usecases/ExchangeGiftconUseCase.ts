/**
 * ExchangeGiftconUseCase
 *
 * 기프티콘 교환 유스케이스
 * - 보안 검증 -> 포인트 차감 -> 기프티쇼 API 호출 -> 결과 저장
 * - 실패 시 자동 포인트 환불
 */

import { Result } from '@/shared/result'
import { ValidationError, DomainError } from '@/domain/errors'
import { Guard } from '@/shared/guard'
import { UserId, PhoneNumber } from '@/domain/value-objects'
import {
  GiftExchange,
  PointCost,
  GoodsCode,
  SecurityBlockedError,
  InsufficientPointsError,
  GiftishowApiError,
} from '@/domain/giftshop'
import { IGiftExchangeRepository } from '../ports/IGiftExchangeRepository'
import { IGiftishowGateway } from '../ports/IGiftishowGateway'
import { IPointServicePort } from '../ports/IPointServicePort'
import { ISecurityServicePort } from '../ports/ISecurityServicePort'

/**
 * 기프티콘 교환 입력
 */
export interface ExchangeGiftconInput {
  userId: string
  goodsCode: string
  goodsName: string
  pointCost: number
  phoneNumber: string
  goodsImgB?: string // 상품 이미지 URL (교환 시점 스냅샷)
  goodsComName?: string // 브랜드명 (교환 시점 스냅샷)
}

/**
 * 기프티콘 교환 출력
 */
export interface ExchangeGiftconOutput {
  exchangeId: string
  status: string
  newBalance: number
  giftishowResponse?: {
    trId: string
    orderNo: string
    pinNo?: string
  }
}

/**
 * 기프티콘 교환 유스케이스
 */
export class ExchangeGiftconUseCase {
  constructor(
    private readonly repository: IGiftExchangeRepository,
    private readonly giftishowGateway: IGiftishowGateway,
    private readonly pointService: IPointServicePort,
    private readonly securityService: ISecurityServicePort
  ) {}

  /**
   * 기프티콘 교환 실행
   */
  async execute(
    input: ExchangeGiftconInput
  ): Promise<
    Result<
      ExchangeGiftconOutput,
      ValidationError | SecurityBlockedError | InsufficientPointsError | GiftishowApiError | DomainError
    >
  > {
    // 1. 입력 검증 및 Value Objects 생성
    const validationResult = this.validateAndCreateValueObjects(input)
    if (validationResult.isErr()) {
      return Result.err(validationResult.getError())
    }
    const { userId, goodsCode, pointCost, phoneNumber } = validationResult.getValue()

    // 2. 보안 검증
    const securityResult = await this.securityService.checkExchange({
      userId: input.userId,
      phoneNumber: input.phoneNumber,
      amount: input.pointCost,
      goodsCode: input.goodsCode,
    })

    if (securityResult.isErr()) {
      return Result.err(securityResult.getError())
    }

    const securityCheck = securityResult.getValue()
    if (!securityCheck.allowed) {
      return Result.err(new SecurityBlockedError(securityCheck.reason || '보안 정책 위반'))
    }

    // 3. GiftExchange 엔티티 생성
    const exchangeResult = GiftExchange.create({
      userId,
      goodsCode,
      goodsName: input.goodsName,
      pointCost,
      phoneNumber,
      goodsImgB: input.goodsImgB,
      goodsComName: input.goodsComName,
    })

    if (exchangeResult.isErr()) {
      return Result.err(exchangeResult.getError())
    }
    const exchange = exchangeResult.getValue()

    // 4. 초기 상태로 저장
    const saveResult = await this.repository.save(exchange)
    if (saveResult.isErr()) {
      return Result.err(saveResult.getError())
    }

    // 5. 포인트 차감
    const deductResult = await this.pointService.deduct({
      userId: input.userId,
      amount: input.pointCost,
      reason: `기프티콘 교환: ${input.goodsName}`,
      referenceId: exchange.id.value,
    })

    if (deductResult.isErr()) {
      return Result.err(deductResult.getError())
    }
    const { transactionId, newBalance } = deductResult.getValue()

    // 6. 처리 시작 상태로 변경
    const startResult = exchange.startProcessing(transactionId)
    if (startResult.isErr()) {
      // 포인트 환불 후 에러 반환
      await this.refundPoints(input.userId, input.pointCost, transactionId, '상태 전이 실패')
      return Result.err(startResult.getError())
    }

    // 7. 기프티쇼 API 호출
    const giftishowResult = await this.giftishowGateway.sendGifticon({
      goodsCode: input.goodsCode,
      phoneNumber: input.phoneNumber,
      orderNo: exchange.id.value,
    })

    if (giftishowResult.isErr()) {
      // 실패 시 포인트 환불 및 상태 변경
      await this.handleGiftishowFailure(exchange, transactionId, input, giftishowResult.getError())
      return Result.err(giftishowResult.getError())
    }

    const giftishowResponse = giftishowResult.getValue()

    // 8. 완료 상태로 변경
    const completeResult = exchange.complete({
      orderNo: giftishowResponse.orderNo,
      pinNo: giftishowResponse.pinNo,
      trId: giftishowResponse.trId,
    })

    if (completeResult.isErr()) {
      return Result.err(completeResult.getError())
    }

    // 9. 최종 상태 저장
    await this.repository.update(exchange)

    // 10. 보안 이벤트 로깅
    await this.securityService.logSecurityEvent(input.userId, 'EXCHANGE_COMPLETED', {
      exchangeId: exchange.id.value,
      goodsCode: input.goodsCode,
      pointCost: input.pointCost,
    })

    return Result.ok({
      exchangeId: exchange.id.value,
      status: exchange.status.value,
      newBalance,
      giftishowResponse: {
        trId: giftishowResponse.trId,
        orderNo: giftishowResponse.orderNo,
        pinNo: giftishowResponse.pinNo,
      },
    })
  }

  /**
   * 입력 검증 및 Value Objects 생성
   */
  private validateAndCreateValueObjects(input: ExchangeGiftconInput): Result<
    {
      userId: UserId
      goodsCode: GoodsCode
      pointCost: PointCost
      phoneNumber: PhoneNumber
    },
    ValidationError
  > {
    // userId 생성
    const userIdResult = UserId.create(input.userId)
    if (userIdResult.isErr()) {
      return Result.err(userIdResult.getError())
    }

    // goodsCode 생성
    const goodsCodeResult = GoodsCode.create(input.goodsCode)
    if (goodsCodeResult.isErr()) {
      return Result.err(goodsCodeResult.getError())
    }

    // pointCost 생성
    const pointCostResult = PointCost.create(input.pointCost)
    if (pointCostResult.isErr()) {
      return Result.err(pointCostResult.getError())
    }

    // phoneNumber 생성
    const phoneNumberResult = PhoneNumber.create(input.phoneNumber)
    if (phoneNumberResult.isErr()) {
      return Result.err(phoneNumberResult.getError())
    }

    // goodsName 검증
    const nameGuard = Guard.againstEmpty(input.goodsName, '상품명')
    if (nameGuard.isErr()) {
      return Result.err(nameGuard.getError())
    }

    return Result.ok({
      userId: userIdResult.getValue(),
      goodsCode: goodsCodeResult.getValue(),
      pointCost: pointCostResult.getValue(),
      phoneNumber: phoneNumberResult.getValue(),
    })
  }

  /**
   * 포인트 환불
   */
  private async refundPoints(
    userId: string,
    amount: number,
    transactionId: string,
    reason: string
  ): Promise<void> {
    await this.pointService.refund({
      userId,
      amount,
      originalTransactionId: transactionId,
      reason: `기프티콘 교환 실패로 인한 환불: ${reason}`,
    })
  }

  /**
   * 기프티쇼 API 실패 처리
   */
  private async handleGiftishowFailure(
    exchange: GiftExchange,
    transactionId: string,
    input: ExchangeGiftconInput,
    error: GiftishowApiError
  ): Promise<void> {
    // 실패 상태로 변경
    exchange.fail(error.message)

    // 상태 업데이트 저장
    await this.repository.update(exchange)

    // 포인트 환불
    await this.refundPoints(input.userId, input.pointCost, transactionId, error.message)

    // 보안 이벤트 로깅
    await this.securityService.logSecurityEvent(input.userId, 'EXCHANGE_FAILED', {
      exchangeId: exchange.id.value,
      error: error.message,
    })
  }
}
