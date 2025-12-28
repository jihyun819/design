/**
 * Referral UseCase Factories
 *
 * Clean Architecture 팩토리 패턴
 * - Server Component에서 사용
 * - NextAuth 사용자를 위해 Admin 클라이언트 사용 (RLS 우회)
 */

import { createAdminSupabaseClient } from '@/lib/supabase/server'
import { SupabaseReferralRepository } from './SupabaseReferralRepository'
import {
  GenerateReferralCodeUseCase,
  ApplyReferralCodeUseCase,
  GetAvailableDiscountUseCase,
  CompleteReferralUseCase,
  GetReferralHistoryUseCase,
  IPointsService,
} from '@/application/referral'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://luckberry.kr'

/**
 * 레퍼럴 코드 생성 UseCase 팩토리
 */
export async function createGenerateReferralCodeUseCase(): Promise<GenerateReferralCodeUseCase> {
  const supabase = createAdminSupabaseClient()
  const repository = new SupabaseReferralRepository(supabase)
  return new GenerateReferralCodeUseCase(repository, BASE_URL)
}

/**
 * 레퍼럴 코드 적용 UseCase 팩토리
 */
export async function createApplyReferralCodeUseCase(): Promise<ApplyReferralCodeUseCase> {
  const supabase = createAdminSupabaseClient()
  const repository = new SupabaseReferralRepository(supabase)
  return new ApplyReferralCodeUseCase(repository)
}

/**
 * 사용 가능한 할인 조회 UseCase 팩토리
 */
export async function createGetAvailableDiscountUseCase(): Promise<GetAvailableDiscountUseCase> {
  const supabase = createAdminSupabaseClient()
  const repository = new SupabaseReferralRepository(supabase)
  return new GetAvailableDiscountUseCase(repository)
}

/**
 * 레퍼럴 완료 UseCase 팩토리
 */
export async function createCompleteReferralUseCase(
  pointsService: IPointsService
): Promise<CompleteReferralUseCase> {
  const supabase = createAdminSupabaseClient()
  const repository = new SupabaseReferralRepository(supabase)
  return new CompleteReferralUseCase(repository, pointsService)
}

/**
 * 레퍼럴 내역 조회 UseCase 팩토리
 */
export async function createGetReferralHistoryUseCase(): Promise<GetReferralHistoryUseCase> {
  const supabase = createAdminSupabaseClient()
  const repository = new SupabaseReferralRepository(supabase)
  return new GetReferralHistoryUseCase(repository)
}

/**
 * 레퍼럴 Repository 직접 생성 (API Route에서 사용)
 */
export async function createReferralRepository(): Promise<SupabaseReferralRepository> {
  const supabase = createAdminSupabaseClient()
  return new SupabaseReferralRepository(supabase)
}
