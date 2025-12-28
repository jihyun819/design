import { createServerSupabaseClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    const supabase = await createServerSupabaseClient()

    // Exchange code for session
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      console.error('Auth callback error:', error)
      return NextResponse.redirect(`${requestUrl.origin}/?auth=true&error=auth_failed`)
    }

    // 로그인 성공 후 사용자 정보 확인
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      // profiles 테이블에 사용자 정보 저장 (없으면 생성)
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          email: user.email!,
          name: user.user_metadata.full_name || user.user_metadata.name || user.user_metadata.preferred_username || null,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'id'
        })

      if (profileError) {
        console.error('Profile upsert error:', profileError)
      }
    }

    // redirect 파라미터가 있으면 해당 URL로, 없으면 홈으로 리다이렉트
    const redirectTo = requestUrl.searchParams.get('redirect')
    if (redirectTo) {
      // 상대 경로인 경우 origin 추가
      const finalRedirectUrl = redirectTo.startsWith('/')
        ? `${requestUrl.origin}${redirectTo}`
        : redirectTo
      return NextResponse.redirect(finalRedirectUrl)
    }

    return NextResponse.redirect(`${requestUrl.origin}/`)
  }

  // Code가 없으면 에러
  return NextResponse.redirect(`${requestUrl.origin}/?auth=true&error=no_code`)
}
