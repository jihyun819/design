/**
 * 기프티콘 교환 내역 API
 *
 * GET /api/giftshop/history
 *
 * Clean Architecture 리팩토링:
 * - UseCase를 통한 비즈니스 로직 처리
 * - API Route는 Presentation Layer로서 요청/응답 변환만 담당
 */

import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser, createAdminClient } from '@/infrastructure/auth/authHelpers'
import { GiftshopUseCaseFactory } from '@/infrastructure/giftshop/factories'

// ============================================================================
// API Route Handler
// ============================================================================

export async function GET(request: NextRequest) {
  try {
    // 1. 사용자 인증
    const authResult = await authenticateUser()
    if (authResult.isErr()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const { user } = authResult.getValue()

    // 2. 쿼리 파라미터 파싱
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)

    // 페이지 유효성 검사
    const safePage = Math.max(1, page)
    const safeLimit = Math.min(Math.max(1, limit), 100) // 최대 100개

    const offset = (safePage - 1) * safeLimit

    // 3. UseCase 팩토리 생성
    const adminClient = createAdminClient()
    const factory = new GiftshopUseCaseFactory(adminClient)
    const getHistoryUseCase = factory.createGetHistoryUseCase()

    // 4. UseCase 실행
    const result = await getHistoryUseCase.execute({
      userId: user.id,
      limit: safeLimit,
      offset,
    })

    // 5. 결과 처리
    if (result.isErr()) {
      console.error('[GiftshopHistory] UseCase error:', result.getError())
      return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 })
    }

    const output = result.getValue()

    // 6. 응답 형식 변환 (기존 API 호환성 유지)
    const history = output.exchanges.map((exchange) => ({
      id: exchange.id,
      userId: user.id,
      goodsCode: exchange.goodsCode,
      goodsName: exchange.goodsName,
      // DB에서 조회한 값 사용 (기존 데이터 NULL에 대한 폴백)
      goodsImgB: exchange.goodsImgB || null,
      goodsComName: exchange.goodsComName || '브랜드 정보 없음',
      pointCost: exchange.pointCost,
      phoneNumber: exchange.phoneNumber,
      status: exchange.status,
      giftishowTrNo: exchange.giftishowResponse?.trId || null,
      errorMessage: exchange.errorMessage,
      createdAt: exchange.createdAt,
      completedAt: exchange.completedAt,
    }))

    return NextResponse.json({
      success: true,
      history,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total: output.total,
        totalPages: Math.ceil(output.total / safeLimit),
      },
    })
  } catch (error) {
    console.error('[GiftshopHistory] Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
