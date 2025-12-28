/**
 * Admin Authentication Middleware
 *
 * API Route 핸들러를 감싸서 관리자 인증을 처리하는 HOF(Higher-Order Function)
 * - 인증 성공: 핸들러에 adminId context 전달
 * - 인증 실패: 401/403 응답 반환
 * - 에러 발생: 500 응답 반환 및 로깅
 */

import { NextRequest, NextResponse } from 'next/server'
import { checkAdminAuth, AUTH_ERROR } from '@/lib/admin'

/**
 * 관리자 인증 컨텍스트
 * 인증된 핸들러에 전달되는 관리자 정보
 */
export type AdminContext = {
  adminId: string
}

/**
 * 관리자 인증이 필요한 API 핸들러 타입
 * RouteParams는 동적 라우트([id] 등)를 위한 선택적 파라미터
 */
type AdminHandler<TRouteParams = unknown> = (
  request: NextRequest,
  context: AdminContext,
  routeParams?: TRouteParams
) => Promise<NextResponse>

/**
 * 관리자 인증 미들웨어
 *
 * @param handler - 인증 후 실행될 핸들러
 * @returns 인증 로직이 포함된 래핑된 핸들러
 *
 * @example
 * ```typescript
 * // 기본 사용법
 * export const POST = withAdminAuth(async (request, { adminId }) => {
 *   // adminId를 사용하여 비즈니스 로직 처리
 *   return NextResponse.json({ success: true })
 * })
 *
 * // 동적 라우트와 함께 사용
 * interface RouteParams {
 *   params: Promise<{ id: string }>
 * }
 *
 * export const PUT = withAdminAuth(async (request, { adminId }, routeParams?: RouteParams) => {
 *   const { id } = await routeParams!.params
 *   return NextResponse.json({ success: true, id })
 * })
 * ```
 */
export function withAdminAuth<TRouteParams = unknown>(handler: AdminHandler<TRouteParams>) {
  return async (request: NextRequest, routeParams?: TRouteParams): Promise<NextResponse> => {
    const { isAdmin, adminId, error, isExpired } = await checkAdminAuth()

    // 인증 실패 처리
    if (!isAdmin || !adminId) {
      // 토큰 만료 또는 미인증 → 401
      // 토큰 무효 또는 권한 부족 → 403
      const isUnauthorized = !error ||
        error === AUTH_ERROR.UNAUTHORIZED ||
        error === AUTH_ERROR.TOKEN_EXPIRED ||
        isExpired
      const statusCode = isUnauthorized ? 401 : 403

      // 클라이언트 친화적 에러 메시지
      const clientError = isExpired ? 'Session expired' : (error || 'Unauthorized')

      return NextResponse.json(
        { error: clientError },
        { status: statusCode }
      )
    }

    // 인증 성공: 핸들러 실행 (routeParams 전달)
    try {
      return await handler(request, { adminId }, routeParams)
    } catch (handlerError) {
      // JSON 파싱 에러 처리
      if (handlerError instanceof SyntaxError && handlerError.message.includes('JSON')) {
        console.error('Admin API JSON parse error:', handlerError.message)
        return NextResponse.json(
          { error: 'Invalid JSON format in request body' },
          { status: 400 }
        )
      }

      console.error('Admin API error:', handlerError)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}
