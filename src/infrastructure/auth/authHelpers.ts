/**
 * API Route용 공통 인증 헬퍼
 *
 * Supabase Auth (Google, Kakao) → NextAuth (Naver) 순서로 인증 확인
 */

import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { Result } from '@/shared/result'
import { UnauthorizedError } from '@/domain/errors/DomainError'

/**
 * 인증된 사용자 정보
 */
export interface AuthenticatedUser {
  id: string
  email: string | null
  name: string | null
  provider: string | null
}

/**
 * 인증 결과
 */
export interface AuthResult {
  user: AuthenticatedUser
  supabase: SupabaseClient
}

/**
 * Supabase 클라이언트 생성
 */
export async function createSupabaseClient(): Promise<SupabaseClient> {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )
}

/**
 * Service Role 클라이언트 생성 (RLS 우회용)
 */
export function createAdminClient(): SupabaseClient {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll() {
          return []
        },
        setAll() {},
      },
    }
  )
}

/**
 * 사용자 인증 확인
 *
 * @returns 인증 성공 시 사용자 정보, 실패 시 UnauthorizedError
 */
export async function authenticateUser(): Promise<Result<AuthResult, UnauthorizedError>> {
  const supabase = await createSupabaseClient()

  // 1. Supabase Auth 체크 (Google, Kakao)
  const {
    data: { user: supabaseUser },
  } = await supabase.auth.getUser()

  if (supabaseUser) {
    return Result.ok({
      user: {
        id: supabaseUser.id,
        email: supabaseUser.email || null,
        name:
          supabaseUser.user_metadata?.full_name ||
          supabaseUser.user_metadata?.name ||
          null,
        provider: supabaseUser.app_metadata?.provider || 'email',
      },
      supabase,
    })
  }

  // 2. NextAuth 세션 체크 (Naver)
  const session = await getServerSession(authOptions)
  if (session?.user?.id) {
    return Result.ok({
      user: {
        id: session.user.id,
        email: session.user.email || null,
        name: session.user.name || null,
        provider: 'naver',
      },
      supabase,
    })
  }

  return Result.err(new UnauthorizedError('로그인이 필요합니다'))
}

/**
 * 사용자 ID만 추출
 *
 * @returns 인증된 사용자 ID 또는 null
 */
export async function getUserId(): Promise<string | null> {
  const result = await authenticateUser()
  if (result.isOk()) {
    return result.getValue().user.id
  }
  return null
}
