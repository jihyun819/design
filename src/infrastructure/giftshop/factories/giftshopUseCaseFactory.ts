/**
 * Giftshop UseCase Factory
 *
 * API Route에서 UseCase를 생성하기 위한 팩토리
 * DI 컨테이너 없이 직접 의존성을 주입
 */

import { SupabaseClient } from '@supabase/supabase-js'
import { ExchangeGiftconUseCase } from '@/application/giftshop/usecases/ExchangeGiftconUseCase'
import { GetExchangeHistoryUseCase } from '@/application/giftshop/usecases/GetExchangeHistoryUseCase'
import { ResendGiftconUseCase } from '@/application/giftshop/usecases/ResendGiftconUseCase'
import { SupabaseGiftExchangeRepository } from '../SupabaseGiftExchangeRepository'
import { GiftishowApiGateway } from '../GiftishowApiGateway'
import { PointServiceAdapter } from '../PointServiceAdapter'
import { SecurityServiceAdapter } from '../SecurityServiceAdapter'

/**
 * Giftshop UseCase 팩토리
 */
export class GiftshopUseCaseFactory {
  private readonly repository: SupabaseGiftExchangeRepository
  private readonly gateway: GiftishowApiGateway
  private readonly pointService: PointServiceAdapter
  private readonly securityService: SecurityServiceAdapter

  constructor(supabase: SupabaseClient) {
    this.repository = new SupabaseGiftExchangeRepository(supabase)
    this.gateway = new GiftishowApiGateway()
    this.pointService = new PointServiceAdapter()  // 기본 baseUrl 사용
    this.securityService = new SecurityServiceAdapter()  // 기본 baseUrl 사용
  }

  /**
   * 기프티콘 교환 UseCase 생성
   */
  createExchangeUseCase(): ExchangeGiftconUseCase {
    return new ExchangeGiftconUseCase(
      this.repository,
      this.gateway,
      this.pointService,
      this.securityService
    )
  }

  /**
   * 교환 내역 조회 UseCase 생성
   */
  createGetHistoryUseCase(): GetExchangeHistoryUseCase {
    return new GetExchangeHistoryUseCase(this.repository)
  }

  /**
   * 재발송 UseCase 생성
   */
  createResendUseCase(): ResendGiftconUseCase {
    return new ResendGiftconUseCase(this.repository, this.gateway)
  }
}
