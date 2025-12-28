/**
 * Admin Infrastructure Factories
 *
 * 관리자 기능을 위한 팩토리 함수 모음
 *
 * @updated 2025-12-26 - Phase 8: Clean Architecture 구현
 *                       GrantPointsUseCase 사용 (pointService 의존성 제거)
 */

import { createServiceRoleClient } from '@/lib/supabase/storage'
import { SupabaseAdminPointRepository } from './SupabaseAdminPointRepository'
import { createGrantPointsUseCase } from '@/src/infrastructure/points/factories'
import { Result } from '@/shared/result'
import { DomainError, ValidationError, InfrastructureError } from '@/domain/errors'
import type {
  AdminGrantPointsInput,
  AdminGrantPointsOutput,
  AdminDeductPointsInput,
  AdminDeductPointsOutput,
} from '@/application/admin/points/usecases'

/**
 * 관리자 포인트 지급 Use Case 생성
 *
 * GrantPointsUseCase를 사용하여 관리자 포인트 지급 기능 제공
 */
export function createAdminGrantPointsUseCase() {
  return {
    async execute(
      input: AdminGrantPointsInput
    ): Promise<Result<AdminGrantPointsOutput, DomainError>> {
      const useCase = await createGrantPointsUseCase()
      const result = await useCase.execute({
        userId: input.userId,
        amount: input.amount,
        transactionType: 'admin_grant',
        description: `[관리자 지급] ${input.reason}`,
        metadata: {
          admin_id: input.adminId,
          reason: input.reason,
        },
        skipDuplicateCheck: true, // 관리자 지급은 중복 체크 스킵
      })

      if (result.isErr()) {
        const error = result.getError()
        return Result.err(InfrastructureError.businessError(error.message))
      }

      const output = result.getValue()
      return Result.ok({
        transactionId: output.transactionId,
        newBalance: output.newBalance,
        amount: output.amount,
      })
    },
  }
}

/**
 * 관리자 포인트 회수 Use Case 생성
 *
 * 포인트 차감 로직을 직접 구현 (Supabase 직접 호출)
 * 잔액 검증 및 트랜잭션 기록 수행
 */
export function createAdminDeductPointsUseCase() {
  return {
    async execute(
      input: AdminDeductPointsInput
    ): Promise<Result<AdminDeductPointsOutput, DomainError>> {
      const supabase = await createServiceRoleClient()

      try {
        // 1. 현재 잔액 조회 및 잔액 부족 체크
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('point_balance')
          .eq('id', input.userId)
          .single()

        if (profileError) {
          return Result.err(InfrastructureError.databaseError(`프로필 조회 실패: ${profileError.message}`))
        }

        const currentBalance = profile?.point_balance || 0

        if (currentBalance < input.amount) {
          return Result.err(
            ValidationError.invalidField('amount', '포인트 잔액이 부족합니다')
          )
        }

        const newBalance = currentBalance - input.amount

        // 2. 포인트 잔액 업데이트
        const { error: balanceError } = await supabase
          .from('profiles')
          .update({ point_balance: newBalance })
          .eq('id', input.userId)

        if (balanceError) {
          return Result.err(InfrastructureError.databaseError(`잔액 업데이트 실패: ${balanceError.message}`))
        }

        // 3. 트랜잭션 기록 (음수로 저장)
        const { data: transaction, error: txError } = await supabase
          .from('point_transactions')
          .insert({
            user_id: input.userId,
            amount: -input.amount, // 음수로 저장
            balance_after: newBalance,
            transaction_type: 'adjustment',
            reference_type: 'admin_adjustment',
            reference_id: input.adminId,
            description: `[관리자 회수] ${input.reason}`,
            metadata: {
              admin_id: input.adminId,
              reason: input.reason,
            },
          })
          .select()
          .single()

        if (txError) {
          // 롤백 시도
          await supabase
            .from('profiles')
            .update({ point_balance: currentBalance })
            .eq('id', input.userId)

          return Result.err(InfrastructureError.databaseError(`트랜잭션 기록 실패: ${txError.message}`))
        }

        return Result.ok({
          transactionId: transaction?.id || '',
          newBalance: newBalance,
          amount: -(input.amount), // 음수로 반환
        })
      } catch (error) {
        console.error('Admin deduct points error:', error)
        return Result.err(
          InfrastructureError.businessError(
            error instanceof Error ? error.message : '포인트 회수 실패'
          )
        )
      }
    },
  }
}

/**
 * 관리자 포인트 조회용 Repository 생성
 */
export async function createAdminPointRepository(): Promise<SupabaseAdminPointRepository> {
  const supabase = await createServiceRoleClient()
  return new SupabaseAdminPointRepository(supabase)
}

/**
 * Use Case 타입 (duck typing)
 * 실제 클래스 대신 인터페이스로 타입 정의
 */
export type AdminGrantPointsUseCaseLike = ReturnType<typeof createAdminGrantPointsUseCase>
export type AdminDeductPointsUseCaseLike = ReturnType<typeof createAdminDeductPointsUseCase>
