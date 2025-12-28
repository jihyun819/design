/**
 * GetExchangeHistoryUseCase
 *
 * 기프트 교환 내역 조회 유스케이스
 */

import { Result } from '@/shared/result'
import { DomainError, ValidationError } from '@/domain/errors'
import { UserId } from '@/domain/value-objects'
import { GiftExchange } from '@/domain/giftshop'
import { IGiftExchangeRepository } from '../ports/IGiftExchangeRepository'

/**
 * 교환 내역 조회 입력
 */
export interface GetExchangeHistoryInput {
  userId: string
  limit?: number
  offset?: number
}

/**
 * 교환 내역 DTO
 */
export interface ExchangeHistoryDTO {
  id: string
  goodsCode: string
  goodsName: string
  pointCost: number
  phoneNumber: string
  status: string
  giftishowResponse?: {
    orderNo?: string
    pinNo?: string
    trId?: string
  }
  errorMessage?: string
  completedAt?: string
  createdAt: string
  goodsImgB?: string // 상품 이미지 URL (교환 시점 스냅샷)
  goodsComName?: string // 브랜드명 (교환 시점 스냅샷)
}

/**
 * 교환 내역 조회 출력
 */
export interface GetExchangeHistoryOutput {
  exchanges: ExchangeHistoryDTO[]
  total: number
  hasMore: boolean
}

/**
 * 교환 내역 조회 유스케이스
 */
export class GetExchangeHistoryUseCase {
  private static readonly DEFAULT_LIMIT = 10
  private static readonly DEFAULT_OFFSET = 0

  constructor(private readonly repository: IGiftExchangeRepository) {}

  /**
   * 교환 내역 조회 실행
   */
  async execute(
    input: GetExchangeHistoryInput
  ): Promise<Result<GetExchangeHistoryOutput, ValidationError | DomainError>> {
    // 1. UserId 생성
    const userIdResult = UserId.create(input.userId)
    if (userIdResult.isErr()) {
      return Result.err(userIdResult.getError())
    }
    const userId = userIdResult.getValue()

    // 2. 페이지네이션 옵션 설정
    const limit = input.limit ?? GetExchangeHistoryUseCase.DEFAULT_LIMIT
    const offset = input.offset ?? GetExchangeHistoryUseCase.DEFAULT_OFFSET

    // 3. 교환 내역 조회
    const exchangesResult = await this.repository.findByUserId(userId, { limit, offset })
    if (exchangesResult.isErr()) {
      return Result.err(exchangesResult.getError())
    }
    const exchanges = exchangesResult.getValue()

    // 4. 총 개수 조회
    const countResult = await this.repository.countByUserId(userId)
    if (countResult.isErr()) {
      return Result.err(countResult.getError())
    }
    const total = countResult.getValue()

    // 5. DTO 변환 및 결과 반환
    const exchangeDTOs = exchanges.map(this.toDTO)
    const hasMore = offset + exchanges.length < total

    return Result.ok({
      exchanges: exchangeDTOs,
      total,
      hasMore,
    })
  }

  /**
   * GiftExchange 엔티티를 DTO로 변환
   */
  private toDTO(exchange: GiftExchange): ExchangeHistoryDTO {
    const giftishowResponse = exchange.giftishowResponse
    const row = exchange.toPersistence()

    return {
      id: exchange.id.value,
      goodsCode: exchange.goodsCode.value,
      goodsName: exchange.goodsName,
      pointCost: exchange.pointCost.value,
      phoneNumber: exchange.phoneNumber.value,
      status: exchange.status.value,
      giftishowResponse: giftishowResponse
        ? {
            orderNo: giftishowResponse.orderNo,
            pinNo: giftishowResponse.pinNo,
            trId: giftishowResponse.trId as string | undefined,
          }
        : undefined,
      errorMessage: exchange.errorMessage ?? undefined,
      completedAt: exchange.completedAt?.toISOString(),
      createdAt: row.created_at,
      goodsImgB: exchange.goodsImgB ?? undefined,
      goodsComName: exchange.goodsComName ?? undefined,
    }
  }
}
