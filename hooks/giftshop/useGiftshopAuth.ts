'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { createClientSupabaseClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'

// ============================================================================
// Design Mode (디자인 추출용 - 인증 우회)
// ============================================================================

const IS_DESIGN_MODE = process.env.NEXT_PUBLIC_DESIGN_MODE === 'true'

export interface GiftshopAuthState {
  isAuthLoading: boolean
  isLoggedIn: boolean
  supabaseUser: User | null
  loginModalOpen: boolean
  setLoginModalOpen: (open: boolean) => void
}

/**
 * 기프티샵 인증 상태 관리 훅
 * - NextAuth + Supabase 이중 인증 체크
 */
export function useGiftshopAuth(): GiftshopAuthState {
  const [loginModalOpen, setLoginModalOpen] = useState(false)

  // 디자인 모드: 즉시 로그인됨으로 처리
  if (IS_DESIGN_MODE) {
    return {
      isAuthLoading: false,
      isLoggedIn: true,
      supabaseUser: null,
      loginModalOpen,
      setLoginModalOpen,
    }
  }

  const { data: nextAuthSession, status: nextAuthStatus } = useSession()
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null)
  const [supabaseLoading, setSupabaseLoading] = useState(true)

  const supabase = createClientSupabaseClient()

  // Supabase 인증 상태 체크
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSupabaseUser(session?.user ?? null)
      setSupabaseLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSupabaseUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const isAuthLoading = nextAuthStatus === 'loading' || supabaseLoading
  const isLoggedIn = !!(nextAuthSession?.user || supabaseUser)

  return {
    isAuthLoading,
    isLoggedIn,
    supabaseUser,
    loginModalOpen,
    setLoginModalOpen,
  }
}
