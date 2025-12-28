import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()

    // Supabase client 생성
    const supabase = createServerClient(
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

    // 인증 확인
    let userId: string | null = null
    let isSupabaseAuth = false

    // 1. Supabase Auth 체크 (Google, Kakao)
    const {
      data: { user: supabaseUser },
    } = await supabase.auth.getUser()

    if (supabaseUser) {
      userId = supabaseUser.id
      isSupabaseAuth = true
    } else {
      // 2. NextAuth 세션 체크 (Naver)
      const session = await getServerSession(authOptions)
      if (session?.user?.id) {
        userId = session.user.id
      }
    }

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Service role client로 탈퇴 처리 (RLS 우회)
    const supabaseAdmin = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        cookies: {
          getAll() { return [] },
          setAll() {},
        },
      }
    )

    // 1. 리뷰 익명화
    const { error: reviewError } = await supabaseAdmin
      .from('reviews')
      .update({ reviewer_name: '탈퇴한 사용자' })
      .eq('user_id', userId)

    if (reviewError) {
      console.error('Review anonymization error:', reviewError)
      // 리뷰 익명화 실패해도 계속 진행
    }

    // 2. profiles 테이블 soft delete
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .update({
        deleted_at: new Date().toISOString(),
        name: '탈퇴한 사용자',
        email: null,
      })
      .eq('id', userId)

    if (profileError) {
      console.error('Profile soft delete error:', profileError)
      return NextResponse.json(
        { error: '탈퇴 처리 중 오류가 발생했습니다.' },
        { status: 500 }
      )
    }

    // 3. NextAuth 사용자인 경우 next_auth_users 테이블도 업데이트
    if (!isSupabaseAuth) {
      const { error: naUserError } = await supabaseAdmin
        .from('next_auth_users')
        .update({
          name: '탈퇴한 사용자',
          email: `deleted_${userId}@withdrawn.local`,
        })
        .eq('id', userId)

      if (naUserError) {
        console.error('NextAuth user update error:', naUserError)
      }
    }

    // 4. Supabase Auth 사용자인 경우 auth.users 비활성화 시도
    // (admin API로만 가능하므로 로그아웃으로 대체)

    // 5. 세션 삭제 (Supabase Auth)
    if (isSupabaseAuth) {
      await supabase.auth.signOut()
    }

    return NextResponse.json({
      success: true,
      message: '탈퇴가 완료되었습니다.',
    })
  } catch (error) {
    console.error('Withdraw error:', error)
    return NextResponse.json(
      { error: '탈퇴 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
