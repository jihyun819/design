/**
 * Point Service (DEPRECATED)
 *
 * @deprecated Phase 8 Clean Architecture 마이그레이션으로 대부분의 함수가 UseCase로 이전됨
 *
 * 마이그레이션 가이드:
 * - getUserPointBalance -> @/infrastructure/points/factories#createGetBalanceUseCase
 * - getPointHistory -> @/infrastructure/points/factories#createGetTransactionHistoryUseCase
 * - grantPoints -> @/infrastructure/points/factories#createGrantPointsUseCase
 * - grantPointsForBlogReview -> @/infrastructure/points/factories#createGrantPointsUseCase
 *
 * 아직 사용 중인 함수:
 * - deductPointsForGiftExchange: 기프티콘 교환 시 포인트 차감 (GiftshopUseCaseFactory에서 사용)
 *
 * 추후 삭제 예정 (Phase 9 이후):
 * - grantPointsForInternalReview (미사용)
 * - grantPointsForReferral (미사용)
 *
 * @updated 2025-12-26 - Phase 8: Clean Architecture 마이그레이션 완료
 * @see {@link @/infrastructure/points} Points Infrastructure
 * @see {@link @/infrastructure/admin} Admin Infrastructure
 */

import { createServiceRoleClient } from '@/lib/supabase/storage'
import type {
  PointTransaction,
  PointTransactionType,
  GrantPointsRequest,
  GrantPointsResponse,
  PointBalanceResponse,
  PointHistoryResponse,
} from '@/types/point'
import type { TierCalculation } from '@/types/review'

/**
 * 사용자 포인트 잔액 조회
 *
 * @deprecated Use createGetBalanceUseCase from @/infrastructure/points/factories instead
 */
export async function getUserPointBalance(userId: string): Promise<PointBalanceResponse> {
  try {
    const supabase = await createServiceRoleClient()

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('point_balance')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Get point balance error:', error)
      return { success: false, balance: 0, error: error.message }
    }

    return {
      success: true,
      balance: profile?.point_balance || 0,
    }
  } catch (error) {
    console.error('Unexpected error in getUserPointBalance:', error)
    return {
      success: false,
      balance: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * 포인트 내역 조회
 *
 * @deprecated Use createGetTransactionHistoryUseCase from @/infrastructure/points/factories instead
 */
export async function getPointHistory(
  userId: string,
  limit: number = 50,
  offset: number = 0
): Promise<PointHistoryResponse> {
  try {
    const supabase = await createServiceRoleClient()

    const { data: transactions, error, count } = await supabase
      .from('point_transactions')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      console.error('Get point history error:', error)
      return { success: false, transactions: [], error: error.message }
    }

    return {
      success: true,
      transactions: transactions || [],
      total_count: count || 0,
    }
  } catch (error) {
    console.error('Unexpected error in getPointHistory:', error)
    return {
      success: false,
      transactions: [],
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * 포인트 적립 (일반)
 *
 * @deprecated Use createGrantPointsUseCase from @/infrastructure/points/factories instead
 */
export async function grantPoints(request: GrantPointsRequest): Promise<GrantPointsResponse> {
  const supabase = await createServiceRoleClient()

  try {
    // 1. 현재 잔액 조회
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('point_balance')
      .eq('id', request.user_id)
      .single()

    if (profileError) {
      throw new Error(`프로필 조회 실패: ${profileError.message}`)
    }

    const currentBalance = profile?.point_balance || 0
    const newBalance = currentBalance + request.amount

    // 2. 포인트 잔액 업데이트
    const { error: balanceError } = await supabase
      .from('profiles')
      .update({ point_balance: newBalance })
      .eq('id', request.user_id)

    if (balanceError) {
      throw new Error(`잔액 업데이트 실패: ${balanceError.message}`)
    }

    // 3. 트랜잭션 기록
    const { data: transaction, error: txError } = await supabase
      .from('point_transactions')
      .insert({
        user_id: request.user_id,
        amount: request.amount,
        balance_after: newBalance,
        transaction_type: request.transaction_type,
        reference_type: request.reference_type,
        reference_id: request.reference_id,
        description: request.description,
        metadata: request.metadata,
      })
      .select()
      .single()

    if (txError) {
      // 롤백 시도
      await supabase
        .from('profiles')
        .update({ point_balance: currentBalance })
        .eq('id', request.user_id)

      throw new Error(`트랜잭션 기록 실패: ${txError.message}`)
    }

    return {
      success: true,
      transaction: transaction as PointTransaction,
      new_balance: newBalance,
    }
  } catch (error) {
    console.error('Grant points error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * 블로그 리뷰 승인 시 포인트 지급
 *
 * @deprecated Use createGrantPointsUseCase from @/infrastructure/points/factories instead
 * @see /api/admin/external-reviews/[reviewId]/route.ts for new implementation
 */
export async function grantPointsForBlogReview(
  userId: string,
  points: number,
  reviewId: string,
  tierInfo: {
    tier_id: string
    tier_name: string
    auto_score: number
    tier_calculation: TierCalculation | null
  }
): Promise<GrantPointsResponse> {
  return grantPoints({
    user_id: userId,
    amount: points,
    transaction_type: 'blog_review',
    reference_type: 'external_review',
    reference_id: reviewId,
    description: `블로그 리뷰 승인 - ${tierInfo.tier_name}`,
    metadata: {
      tier_id: tierInfo.tier_id,
      tier_name: tierInfo.tier_name,
      auto_score: tierInfo.auto_score,
      tier_calculation: tierInfo.tier_calculation,
    },
  })
}

/**
 * 내부 리뷰 작성 시 포인트 지급 (추후 구현)
 */
export async function grantPointsForInternalReview(
  userId: string,
  points: number,
  reviewId: string
): Promise<GrantPointsResponse> {
  return grantPoints({
    user_id: userId,
    amount: points,
    transaction_type: 'internal_review',
    reference_type: 'review',
    reference_id: reviewId,
    description: '내부 리뷰 작성',
  })
}

/**
 * 친구 초대 보상 지급 (추후 구현)
 */
export async function grantPointsForReferral(
  userId: string,
  points: number,
  referralId: string
): Promise<GrantPointsResponse> {
  return grantPoints({
    user_id: userId,
    amount: points,
    transaction_type: 'referral',
    reference_type: 'referral',
    reference_id: referralId,
    description: '친구 초대 보상',
  })
}


/**
 * 포인트 차감 (기프티콘 교환 전용)
 *
 * 기프티콘 교환 시 포인트를 차감합니다.
 * 잔액 검증 및 트랜잭션 기록을 수행합니다.
 *
 * @note 관리자 포인트 회수는 @/infrastructure/admin/factories#createAdminDeductPointsUseCase 사용
 */
export async function deductPointsForGiftExchange(
  userId: string,
  amount: number,
  transactionType: PointTransactionType,
  referenceType: string,
  referenceId: string,
  description: string,
  metadata?: Record<string, unknown>
): Promise<GrantPointsResponse> {
  const supabase = await createServiceRoleClient()

  try {
    // 1. 현재 잔액 조회 및 잔액 부족 체크
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('point_balance')
      .eq('id', userId)
      .single()

    if (profileError) {
      throw new Error(`프로필 조회 실패: ${profileError.message}`)
    }

    const currentBalance = profile?.point_balance || 0

    if (currentBalance < amount) {
      throw new Error('포인트 잔액이 부족합니다')
    }

    const newBalance = currentBalance - amount

    // 2. 포인트 잔액 업데이트
    const { error: balanceError } = await supabase
      .from('profiles')
      .update({ point_balance: newBalance })
      .eq('id', userId)

    if (balanceError) {
      throw new Error(`잔액 업데이트 실패: ${balanceError.message}`)
    }

    // 3. 트랜잭션 기록 (음수로 저장)
    const { data: transaction, error: txError } = await supabase
      .from('point_transactions')
      .insert({
        user_id: userId,
        amount: -amount, // 음수로 저장
        balance_after: newBalance,
        transaction_type: transactionType,
        reference_type: referenceType,
        reference_id: referenceId,
        description,
        metadata,
      })
      .select()
      .single()

    if (txError) {
      // 롤백 시도
      await supabase
        .from('profiles')
        .update({ point_balance: currentBalance })
        .eq('id', userId)

      throw new Error(`트랜잭션 기록 실패: ${txError.message}`)
    }

    return {
      success: true,
      transaction: transaction as PointTransaction,
      new_balance: newBalance,
    }
  } catch (error) {
    console.error('Deduct points error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

