'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut as nextAuthSignOut } from 'next-auth/react'
import { createClientSupabaseClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui-base/sheet'
import { Home, Star, BookOpen, User as UserIcon, Menu, LogOut, LogIn, Gift, ShoppingBag } from 'lucide-react'
import { LoginModal } from '@/components/auth/LoginModal'

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
}

// 공통 네비게이션 (항상 표시)
const publicNavItems: NavItem[] = [
  { label: '홈', href: '/', icon: <Home className="size-5" /> },
  { label: '2026 신년운세', href: '/form', icon: <Star className="size-5" /> },
  { label: '럭키상점', href: '/lucky-shop', icon: <ShoppingBag className="size-5" /> },
  { label: '블로그', href: '/blog', icon: <BookOpen className="size-5" /> },
]

// 로그인 시에만 표시
const authNavItems: NavItem[] = [
  { label: '마이페이지', href: '/mypage', icon: <UserIcon className="size-5" /> },
]

// 로그인 필요한 메뉴 (비로그인 시 로그인 모달 표시)
const loginRequiredItems: NavItem[] = [
  { label: '포인트 상점', href: '/giftshop', icon: <Gift className="size-5" /> },
]

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false)
  const [loginModalOpen, setLoginModalOpen] = useState(false)
  const searchParams = useSearchParams()

  // NextAuth 세션 (네이버)
  const { data: nextAuthSession, status: nextAuthStatus } = useSession()

  // Supabase Auth 세션 (구글, 카카오)
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null)
  const [supabaseLoading, setSupabaseLoading] = useState(true)

  const router = useRouter()
  const supabase = createClientSupabaseClient()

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

  // URL 파라미터로 로그인 모달 자동 열기 (?auth=true)
  useEffect(() => {
    const authParam = searchParams.get('auth')
    if (authParam === 'true' && !loginModalOpen) {
      setLoginModalOpen(true)
      // URL에서 auth 파라미터 제거 (히스토리 정리)
      const url = new URL(window.location.href)
      url.searchParams.delete('auth')
      url.searchParams.delete('error')
      window.history.replaceState({}, '', url.toString())
    }
  }, [searchParams, loginModalOpen])

  const handleLogout = async () => {
    try {
      if (nextAuthSession) {
        await nextAuthSignOut({ callbackUrl: '/' })
        return
      }

      if (supabaseUser) {
        await supabase.auth.signOut()
        setSupabaseUser(null)
        router.refresh()
        router.push('/')
      }
    } catch (error) {
      console.error('Logout error:', error)
      router.push('/')
    }
    setIsOpen(false)
  }

  const isLoading = nextAuthStatus === 'loading' || supabaseLoading
  const isLoggedIn = nextAuthSession?.user || supabaseUser
  const userName = nextAuthSession?.user?.name ||
                   nextAuthSession?.user?.email ||
                   supabaseUser?.user_metadata?.name ||
                   supabaseUser?.email

  const handleNavClick = (href: string) => {
    setIsOpen(false)
    router.push(href)
  }

  const handleLoginClick = () => {
    setIsOpen(false)
    setLoginModalOpen(true)
  }

  // 로그인 필요 메뉴 클릭 핸들러
  const handleLoginRequiredClick = (href: string) => {
    if (isLoggedIn) {
      handleNavClick(href)
    } else {
      // 비로그인 시 로그인 모달 표시
      setIsOpen(false)
      setLoginModalOpen(true)
    }
  }

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger className="inline-flex items-center justify-center rounded-md p-2 text-[#F5EFE6] hover:bg-[#1A1A2E]/50 transition-colors">
          <Menu className="size-6" />
          <span className="sr-only">메뉴 열기</span>
        </SheetTrigger>
        <SheetContent
          side="right"
          className="w-[280px] bg-[#0D0D1A] border-l border-[#C5A572]/20"
        >
          <SheetHeader>
            <SheetTitle className="text-[#F5EFE6] text-left">
              <span className="text-[#C5A572]">럭키베리</span> 메뉴
            </SheetTitle>
          </SheetHeader>

          {/* 사용자 정보 */}
          {!isLoading && isLoggedIn && (
            <div className="mt-6 p-4 bg-[#1A1A2E]/50 rounded-lg border border-[#C5A572]/20">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-gradient-to-br from-[#C5A572] to-[#D4B896] flex items-center justify-center">
                  <UserIcon className="size-5 text-[#1A1A2E]" />
                </div>
                <div>
                  <p className="text-[#F5EFE6] font-medium truncate max-w-[160px]">
                    {userName}
                  </p>
                  <p className="text-[#F5EFE6]/50 text-xs">로그인됨</p>
                </div>
              </div>
            </div>
          )}

          {/* 네비게이션 메뉴 */}
          <nav className="mt-6 space-y-2">
            {/* 공통 메뉴 (항상 표시) */}
            {publicNavItems.map((item) => (
              <button
                key={item.href}
                onClick={() => handleNavClick(item.href)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-[#F5EFE6]/80 hover:text-[#F5EFE6] hover:bg-[#1A1A2E]/50 transition-colors"
              >
                <span className="text-[#C5A572]">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
            {/* 로그인 필요 메뉴 (모든 사용자에게 표시, 비로그인 시 로그인 모달) */}
            {loginRequiredItems.map((item) => (
              <button
                key={item.href}
                onClick={() => handleLoginRequiredClick(item.href)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-[#F5EFE6]/80 hover:text-[#F5EFE6] hover:bg-[#1A1A2E]/50 transition-colors"
              >
                <span className="text-[#C5A572]">{item.icon}</span>
                <span>{item.label}</span>
                {!isLoading && !isLoggedIn && (
                  <span className="ml-auto text-xs text-[#C5A572]/60 bg-[#C5A572]/10 px-2 py-0.5 rounded">
                    로그인 필요
                  </span>
                )}
              </button>
            ))}
            {/* 로그인 시에만 표시되는 메뉴 */}
            {!isLoading && isLoggedIn && authNavItems.map((item) => (
              <button
                key={item.href}
                onClick={() => handleNavClick(item.href)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-[#F5EFE6]/80 hover:text-[#F5EFE6] hover:bg-[#1A1A2E]/50 transition-colors"
              >
                <span className="text-[#C5A572]">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {/* 구분선 */}
          <div className="my-6 border-t border-[#C5A572]/20" />

          {/* 로그인/로그아웃 */}
          {isLoading ? (
            // 로딩 중 - 스켈레톤 버튼 표시
            <div className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-[#1A1A2E]/30 animate-pulse">
              <div className="size-5 bg-[#C5A572]/20 rounded" />
              <div className="h-4 bg-[#C5A572]/20 rounded flex-1" />
            </div>
          ) : isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-900/20 transition-colors"
            >
              <LogOut className="size-5" />
              <span>로그아웃</span>
            </button>
          ) : (
            <button
              onClick={handleLoginClick}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#1A1A2E] font-medium hover:opacity-90 transition-opacity"
            >
              <LogIn className="size-5" />
              <span>로그인</span>
            </button>
          )}
        </SheetContent>
      </Sheet>

      <LoginModal open={loginModalOpen} onOpenChange={setLoginModalOpen} />
    </>
  )
}
