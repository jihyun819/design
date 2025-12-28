/**
 * DI Container Registrations
 *
 * 구현체 등록을 위한 헬퍼 함수
 * 환경별로 다른 구현체를 주입할 수 있도록 팩토리 패턴 사용
 */

import { container, DependencyContainer } from 'tsyringe'
import { SupabaseClient } from '@supabase/supabase-js'
import { TOKENS } from './tokens'

// Infrastructure
import { SupabaseUnitOfWork, IUnitOfWork } from '../shared'
import { SupabasePointRepository } from '../points'
import { SupabaseInternalReviewRepository, SupabaseExternalReviewRepository } from '../review'
import { SupabasePaymentRepository, TossPaymentGateway, TossWidgetGateway } from '../payment'

// Types
import type { IPointRepository } from '@/application/ports/repositories/IPointRepository'
import type { IPaymentRepository } from '@/application/payment/ports/IPaymentRepository'
import type { IInternalReviewRepository } from '@/application/review/ports/IInternalReviewRepository'
import type { IExternalReviewRepository } from '@/application/review/ports/IExternalReviewRepository'

/**
 * 프로덕션 환경 등록 설정
 *
 * Server Component에서 호출
 */
export function registerProductionDependencies(
  supabase: SupabaseClient,
  options?: {
    tossSecretKey?: string
    tossClientKey?: string
  }
): void {
  // Unit of Work
  container.register<IUnitOfWork>(TOKENS.UnitOfWork, {
    useFactory: () => new SupabaseUnitOfWork(supabase),
  })

  // Repositories
  container.register<IPointRepository>(TOKENS.PointRepository, {
    useFactory: (c) => new SupabasePointRepository(supabase, c.resolve(TOKENS.UnitOfWork)),
  })

  container.register<IPaymentRepository>(TOKENS.PaymentRepository, {
    useFactory: () => new SupabasePaymentRepository(supabase),
  })

  container.register<IInternalReviewRepository>(TOKENS.InternalReviewRepository, {
    useFactory: () => new SupabaseInternalReviewRepository(supabase),
  })

  container.register<IExternalReviewRepository>(TOKENS.ExternalReviewRepository, {
    useFactory: () => new SupabaseExternalReviewRepository(supabase),
  })

  // Payment Gateways (optional)
  if (options?.tossSecretKey) {
    container.register(TOKENS.PaymentGateway, {
      useFactory: () => new TossPaymentGateway(options.tossSecretKey!),
    })
  }

  if (options?.tossClientKey) {
    container.register(TOKENS.PaymentWidgetGateway, {
      useFactory: () => new TossWidgetGateway(),
    })
  }
}

/**
 * 특정 Repository만 등록
 *
 * API Route에서 필요한 Repository만 등록할 때 사용
 */
export function registerRepository<T>(
  token: symbol,
  factory: () => T,
  targetContainer: DependencyContainer = container
): void {
  targetContainer.register<T>(token, { useFactory: factory })
}

/**
 * Points 도메인 의존성만 등록
 */
export function registerPointsDependencies(supabase: SupabaseClient): void {
  const unitOfWork = new SupabaseUnitOfWork(supabase)

  container.register<IUnitOfWork>(TOKENS.UnitOfWork, {
    useValue: unitOfWork,
  })

  container.register<IPointRepository>(TOKENS.PointRepository, {
    useFactory: () => new SupabasePointRepository(supabase, unitOfWork),
  })
}

/**
 * Review 도메인 의존성만 등록
 */
export function registerReviewDependencies(supabase: SupabaseClient): void {
  container.register<IInternalReviewRepository>(TOKENS.InternalReviewRepository, {
    useFactory: () => new SupabaseInternalReviewRepository(supabase),
  })

  container.register<IExternalReviewRepository>(TOKENS.ExternalReviewRepository, {
    useFactory: () => new SupabaseExternalReviewRepository(supabase),
  })
}

/**
 * 테스트용 Mock 등록
 */
export function registerTestDependencies(mocks: {
  pointRepository?: IPointRepository
  paymentRepository?: IPaymentRepository
  internalReviewRepository?: IInternalReviewRepository
  externalReviewRepository?: IExternalReviewRepository
  unitOfWork?: IUnitOfWork
}): DependencyContainer {
  const testContainer = container.createChildContainer()

  if (mocks.unitOfWork) {
    testContainer.register<IUnitOfWork>(TOKENS.UnitOfWork, {
      useValue: mocks.unitOfWork,
    })
  }

  if (mocks.pointRepository) {
    testContainer.register<IPointRepository>(TOKENS.PointRepository, {
      useValue: mocks.pointRepository,
    })
  }

  if (mocks.paymentRepository) {
    testContainer.register<IPaymentRepository>(TOKENS.PaymentRepository, {
      useValue: mocks.paymentRepository,
    })
  }

  if (mocks.internalReviewRepository) {
    testContainer.register<IInternalReviewRepository>(TOKENS.InternalReviewRepository, {
      useValue: mocks.internalReviewRepository,
    })
  }

  if (mocks.externalReviewRepository) {
    testContainer.register<IExternalReviewRepository>(TOKENS.ExternalReviewRepository, {
      useValue: mocks.externalReviewRepository,
    })
  }

  return testContainer
}

/**
 * 컨테이너에서 의존성 해결
 */
export function resolve<T>(token: symbol): T {
  return container.resolve<T>(token)
}

/**
 * 특정 컨테이너에서 의존성 해결
 */
export function resolveFrom<T>(targetContainer: DependencyContainer, token: symbol): T {
  return targetContainer.resolve<T>(token)
}
