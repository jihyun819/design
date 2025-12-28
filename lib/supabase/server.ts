import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

// 빌드 시점에서 사용 (generateStaticParams 등) - 쿠키 불필요
export function createBuildTimeSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || ''
  )
}

// 요청 시점에서 사용 (Server Components, Server Actions) - 쿠키 기반
export async function createServerSupabaseClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || '',
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}

// Admin 클라이언트 (RLS 우회) - NextAuth 사용자용 API에서 사용
export function createAdminSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '',
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || ''
  )
}
