/**
 * User Authentication Middleware
 *
 * API Route 핸들러를 감싸서 사용자 인증을 처리하는 HOF(Higher-Order Function)
 * - 인증 성공: 핸들러에 userId, user, supabase context 전달
 * - 인증 실패: 401 응답 반환
 * - 에러 발생: 500 응답 반환 및 로깅
 */

import { NextRequest, NextResponse } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import {
  authenticateUser,
  AuthenticatedUser,
} from '@/src/infrastructure/auth/authHelpers'

/**
 * 사용자 인증 컨텍스트
 * 인증된 핸들러에 전달되는 사용자 정보
 */
export type UserContext = {
  userId: string
  user: AuthenticatedUser
  supabase: SupabaseClient
}

/**
 * 사용자 인증이 필요한 API 핸들러 타입
 * RouteParams는 동적 라우트([id] 등)를 위한 선택적 파라미터
 */
type UserHandler<TRouteParams = unknown> = (
  request: NextRequest,
  context: UserContext,
  routeParams?: TRouteParams
) => Promise<NextResponse>

/**
 * 사용자 인증 미들웨어
 *
 * @param handler - 인증 후 실행될 핸들러
 * @returns 인증 로직이 포함된 래핑된 핸들러
 *
 * @example
 * ```typescript
 * // 기본 사용법
 * export const GET = withUserAuth(async (request, { userId, user, supabase }) => {
 *   // userId, user, supabase를 사용하여 비즈니스 로직 처리
 *   return NextResponse.json({ userId })
 * })
 *
 * // 동적 라우트와 함께 사용
 * interface RouteParams {
 *   params: Promise<{ reportId: string }>
 * }
 *
 * export const GET = withUserAuth(async (request, { userId }, routeParams?: RouteParams) => {
 *   const { reportId } = await routeParams!.params
 *   return NextResponse.json({ userId, reportId })
 * })
 * ```
 */
export function withUserAuth<TRouteParams = unknown>(handler: UserHandler<TRouteParams>) {
  return async (request: NextRequest, routeParams?: TRouteParams): Promise<NextResponse> => {
    const authResult = await authenticateUser()

    // 인증 실패 처리
    if (authResult.isErr()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { user, supabase } = authResult.getValue()

    // 인증 성공: 핸들러 실행 (routeParams 전달)
    try {
      return await handler(request, { userId: user.id, user, supabase }, routeParams)
    } catch (handlerError) {
      console.error('User API error:', handlerError)
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
  }
}
