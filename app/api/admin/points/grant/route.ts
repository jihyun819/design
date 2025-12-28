/**
 * Admin Points Grant/Deduct API
 *
 * POST /api/admin/points/grant
 *
 * Clean Architecture 적용:
 * - withAdminAuth 미들웨어로 인증 처리
 * - Factory 패턴으로 Use Case 생성
 * - Result 모나드로 에러 핸들링
 */

import { NextRequest, NextResponse } from 'next/server'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import {
  createAdminGrantPointsUseCase,
  createAdminDeductPointsUseCase,
} from '@/infrastructure/admin'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import type { AdminPointGrantRequest } from '@/types/admin'

export const POST = withAdminAuth(async (request: NextRequest, { adminId }) => {
  const body: AdminPointGrantRequest = await request.json()

  // 입력 검증
  if (!body.user_id) {
    return NextResponse.json({ error: '사용자를 선택해주세요' }, { status: 400 })
  }

  if (!body.amount || body.amount <= 0) {
    return NextResponse.json({ error: '유효한 금액을 입력해주세요' }, { status: 400 })
  }

  if (!body.reason || body.reason.trim().length === 0) {
    return NextResponse.json({ error: '사유를 입력해주세요' }, { status: 400 })
  }

  // 사용자 존재 확인
  const supabase = await createServiceRoleClient()
  const { data: user, error: userError } = await supabase
    .from('profiles')
    .select('id, name, email, point_balance')
    .eq('id', body.user_id)
    .single()

  if (userError || !user) {
    return NextResponse.json({ error: '사용자를 찾을 수 없습니다' }, { status: 404 })
  }

  // Use Case 실행
  if (body.is_deduction) {
    // 포인트 회수 (차감)
    if ((user.point_balance || 0) < body.amount) {
      return NextResponse.json(
        { error: `현재 잔액(${user.point_balance || 0}P)이 부족합니다` },
        { status: 400 }
      )
    }

    const useCase = createAdminDeductPointsUseCase()
    const result = await useCase.execute({
      userId: body.user_id,
      amount: body.amount,
      reason: body.reason,
      adminId,
    })

    if (result.isErr()) {
      return NextResponse.json(
        { error: result.getError().message },
        { status: 500 }
      )
    }

    const output = result.getValue()
    return NextResponse.json({
      success: true,
      transaction: { id: output.transactionId },
      new_balance: output.newBalance,
      message: `${body.amount}P 회수 완료`,
    })
  } else {
    // 포인트 지급
    const useCase = createAdminGrantPointsUseCase()
    const result = await useCase.execute({
      userId: body.user_id,
      amount: body.amount,
      reason: body.reason,
      adminId,
    })

    if (result.isErr()) {
      return NextResponse.json(
        { error: result.getError().message },
        { status: 500 }
      )
    }

    const output = result.getValue()
    return NextResponse.json({
      success: true,
      transaction: { id: output.transactionId },
      new_balance: output.newBalance,
      message: `${body.amount}P 지급 완료`,
    })
  }
})
