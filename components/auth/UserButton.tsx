'use client'

import { useEffect, useState } from 'react'
import { useSession, signOut as nextAuthSignOut } from 'next-auth/react'
import { createClientSupabaseClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui-base/button'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import { User as UserIcon, FileText, LogOut } from 'lucide-react'
import Link from 'next/link'
import { LoginModal } from './LoginModal'

export function UserButton() {
  const [loginModalOpen, setLoginModalOpen] = useState(false)
  // NextAuth 세션 (네이버)
  const { data: nextAuthSession, status: nextAuthStatus } = useSession()

  // Supabase Auth 세션 (구글, 카카오)
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null)
  const [supabaseLoading, setSupabaseLoading] = useState(true)

  const router = useRouter()
  const supabase = createClientSupabaseClient()

  useEffect(() => {
    // Supabase 세션 확인
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSupabaseUser(session?.user ?? null)
      setSupabaseLoading(false)
    })

    // Supabase 세션 변경 구독
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSupabaseUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleLogout = async () => {
    try {
      // NextAuth 세션이 있으면 NextAuth 로그아웃
      if (nextAuthSession) {
        await nextAuthSignOut({ callbackUrl: '/' })
        return
      }

      // Supabase 세션이 있으면 Supabase 로그아웃
      if (supabaseUser) {
        const { error } = await supabase.auth.signOut()
        if (error) {
          console.error('Supabase logout error:', error)
        }
        setSupabaseUser(null)
        router.refresh()
        router.push('/')
      }
    } catch (error) {
      console.error('Logout error:', error)
      router.push('/')
    }
  }

  // 로딩 중
  const isLoading = nextAuthStatus === 'loading' || supabaseLoading
  if (isLoading) {
    return null
  }

  // 로그인 상태 확인 (둘 중 하나라도 있으면 로그인됨)
  const isLoggedIn = nextAuthSession?.user || supabaseUser
  const userName = nextAuthSession?.user?.name ||
                   nextAuthSession?.user?.email ||
                   supabaseUser?.user_metadata?.name ||
                   supabaseUser?.email

  if (isLoggedIn) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 bg-[#1A1A2E]/80 border border-[#C5A572]/30 text-[#F5EFE6] px-3 py-2 rounded-full text-sm">
          <UserIcon className="size-4 text-[#C5A572]" />
          <span className="max-w-[100px] truncate">
            {userName}
          </span>
        </div>
        <Link
          href="/mypage"
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all h-8 px-2.5 text-[#F5EFE6]/70 hover:text-[#C5A572] hover:bg-[#1A1A2E]/50"
        >
          <FileText className="size-4" />
        </Link>
        <Button
          onClick={handleLogout}
          variant="ghost"
          size="sm"
          className="text-[#F5EFE6]/70 hover:text-[#C5A572] hover:bg-[#1A1A2E]/50"
        >
          <LogOut className="size-4" />
        </Button>
      </div>
    )
  }

  return (
    <>
      <Button
        onClick={() => setLoginModalOpen(true)}
        className="bg-gradient-to-r from-[#C5A572] to-[#D4B896] hover:from-[#D4B896] hover:to-[#C5A572] text-[#1A1A2E] px-4 py-2 rounded-full text-sm font-medium"
      >
        로그인
      </Button>
      <LoginModal open={loginModalOpen} onOpenChange={setLoginModalOpen} />
    </>
  )
}
