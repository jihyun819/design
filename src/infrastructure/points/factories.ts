/**
 * Points Infrastructure Factories
 *
 * Points 관련 UseCase를 생성하기 위한 팩토리 함수
 */

import { createServiceRoleClient } from '@/lib/supabase/storage'
import { GetBalanceUseCase } from '@/application/points/usecases/GetBalanceUseCase'
import { GetTransactionHistoryUseCase } from '@/application/points/usecases/GetTransactionHistoryUseCase'
import { GrantPointsUseCase } from '@/application/points/usecases/GrantPointsUseCase'
import { SupabasePointTransactionRepository } from './SupabasePointTransactionRepository'
import { SupabasePointPolicyService } from './SupabasePointPolicyService'

/**
 * 잔액 조회 UseCase 생성
 */
export async function createGetBalanceUseCase(): Promise<GetBalanceUseCase> {
  const supabase = await createServiceRoleClient()
  const repository = new SupabasePointTransactionRepository(supabase)
  return new GetBalanceUseCase(repository)
}

/**
 * 트랜잭션 내역 조회 UseCase 생성
 */
export async function createGetTransactionHistoryUseCase(): Promise<GetTransactionHistoryUseCase> {
  const supabase = await createServiceRoleClient()
  const repository = new SupabasePointTransactionRepository(supabase)
  return new GetTransactionHistoryUseCase(repository)
}

/**
 * 포인트 적립 UseCase 생성
 */
export async function createGrantPointsUseCase(): Promise<GrantPointsUseCase> {
  const supabase = await createServiceRoleClient()
  const repository = new SupabasePointTransactionRepository(supabase)
  const policyService = new SupabasePointPolicyService(supabase)
  return new GrantPointsUseCase(repository, policyService)
}

/**
 * UseCase 타입 (duck typing)
 */
export type GetBalanceUseCaseLike = GetBalanceUseCase
export type GetTransactionHistoryUseCaseLike = GetTransactionHistoryUseCase
export type GrantPointsUseCaseLike = GrantPointsUseCase
