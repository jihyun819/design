'use client'

import { Button } from '@/components/ui-base/button'
import { createClientSupabaseClient } from '@/lib/supabase/client'
import { signIn, signOut as nextAuthSignOut } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'

type Provider = 'google' | 'kakao' | 'naver'

interface SocialLoginButtonProps {
  provider: Provider
}

const providerConfig = {
  google: {
    name: 'Google',
    icon: '🔵',
    iconColor: 'text-[#4285F4]',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(66,133,244,0.3)]'
  },
  kakao: {
    name: '카카오',
    icon: '💬',
    iconColor: 'text-[#FEE500]',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(254,229,0,0.3)]'
  },
  naver: {
    name: '네이버',
    icon: '🟢',
    iconColor: 'text-[#03C75A]',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(3,199,90,0.3)]'
  }
}

export function SocialLoginButton({ provider }: SocialLoginButtonProps) {
  const config = providerConfig[provider]
  const supabase = createClientSupabaseClient()
  const searchParams = useSearchParams()

  // URL에서 redirect 파라미터 읽기
  const redirectParam = searchParams.get('redirect')

  const handleLogin = async () => {
    // 네이버는 NextAuth 사용
    if (provider === 'naver') {
      // 네이버 로그인 전: 기존 Supabase 세션 정리
      await supabase.auth.signOut()

      // redirect 파라미터가 있으면 해당 URL로, 없으면 홈으로
      const callbackUrl = redirectParam || '/'
      await signIn('naver', { callbackUrl })
      return
    }

    // 구글, 카카오는 Supabase Auth 사용
    // 구글/카카오 로그인 전: 기존 NextAuth 세션 정리
    await nextAuthSignOut({ redirect: false })

    // redirect 파라미터를 callback에 전달
    const callbackUrl = new URL(`${window.location.origin}/auth/callback`)
    if (redirectParam) {
      callbackUrl.searchParams.set('redirect', redirectParam)
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: callbackUrl.toString(),
      }
    })

    if (error) {
      console.error('Login error:', error)
      alert('로그인 중 오류가 발생했습니다. 다시 시도해주세요.')
    }
  }

  return (
    <Button
      onClick={handleLogin}
      className={`
        w-full py-6 text-base font-medium rounded-xl
        bg-[#1A1A2E]/80 backdrop-blur-sm
        border border-[#C5A572]/30
        text-[#F5EFE6]
        hover:border-[#C5A572]/50
        hover:bg-[#1A1A2E]
        ${config.hoverGlow}
        transition-all duration-300
        relative overflow-hidden
        group
      `}
      variant="outline"
    >
      {/* 호버 시 그라디언트 효과 */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#C5A572]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <span className="relative flex items-center justify-center gap-2">
        <span className={config.iconColor}>{config.icon}</span>
        <span>{config.name}로 계속하기</span>
      </span>
    </Button>
  )
}
