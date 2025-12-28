/**
 * DI Container Configuration
 *
 * tsyringe 컨테이너 설정
 * reflect-metadata 폴리필 등록
 */

import 'reflect-metadata'
import { container, DependencyContainer } from 'tsyringe'

/**
 * 글로벌 컨테이너 인스턴스
 * 애플리케이션 전체에서 공유
 */
export { container }

/**
 * 테스트용 자식 컨테이너 생성
 * 각 테스트에서 격리된 의존성 주입 컨텍스트 제공
 */
export function createTestContainer(): DependencyContainer {
  return container.createChildContainer()
}

/**
 * 컨테이너 초기화 상태 확인
 */
let isInitialized = false

/**
 * 컨테이너 초기화 함수
 * 애플리케이션 시작 시 한 번만 호출
 *
 * 주의: 실제 구현체 등록은 런타임 설정에서 수행
 * 이 함수는 기본 설정만 초기화
 *
 * @example
 * ```ts
 * // 프로덕션 설정
 * import { container } from '@/infrastructure/di'
 * import { TOKENS } from '@/infrastructure/di'
 * import { SupabasePaymentRepository, TossPaymentGateway } from '@/infrastructure/payment'
 * import { createServerSupabaseClient } from '@/lib/supabase/server'
 *
 * // Repository 등록
 * container.register(TOKENS.PaymentRepository, {
 *   useFactory: () => new SupabasePaymentRepository(createServerSupabaseClient())
 * })
 *
 * // Gateway 등록
 * container.register(TOKENS.PaymentGateway, {
 *   useFactory: () => new TossPaymentGateway(process.env.TOSS_SECRET_KEY!)
 * })
 *
 * // Use Cases 등록
 * container.register(TOKENS.PreparePaymentUseCase, {
 *   useFactory: (c) => new PreparePaymentUseCase(c.resolve(TOKENS.PaymentRepository))
 * })
 * ```
 */
export function initializeContainer(): void {
  if (isInitialized) {
    return
  }

  // 기본 초기화 (구현체 등록은 별도 설정 파일에서 수행)
  isInitialized = true
}

/**
 * 컨테이너 리셋 (테스트용)
 */
export function resetContainer(): void {
  container.clearInstances()
  isInitialized = false
}
