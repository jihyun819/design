'use client'

import Link from 'next/link'
import { Menu, ChevronRight, Search, Bell, LogOut } from 'lucide-react'
import { usePathname } from 'next/navigation'

import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Avatar, AvatarFallback } from '@/components/ui-base/avatar'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui-base/sheet'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger
} from '@/components/ui-base/dropdown-menu'
import { AdminSidebar } from './AdminSidebar'
import { adminApi } from '@/lib/api-client'

// Page title mapping
const pageTitles: Record<string, string> = {
  '/admin/dashboard': '대시보드',
  '/admin/settings': '설정',
  '/admin/products': '상품 관리',
  '/admin/popups': '프로모션 팝업',
  '/admin/questions': '선택 질문',
  '/admin/notifications': '알림 템플릿',
  '/admin/reviews': '리뷰 관리',
  '/admin/reviews/external': '외부 리뷰',
  '/admin/blog': '블로그',
  '/admin/users': '사용자',
  '/admin/payments': '결제 내역',
  '/admin/reports': '보고서',
}

export function AdminHeader() {
  const pathname = usePathname()
  const currentTitle = pageTitles[pathname || ''] || '관리자'

  const handleLogout = async () => {
    try {
      const response = await adminApi.post('/api/admin/logout')
      if (!response.ok) {
        console.error('[AdminHeader] Logout API failed:', response.status)
      }
      // 로그아웃 후 로그인 페이지로 리다이렉트
      window.location.href = '/admin/login'
    } catch (error) {
      // 401/403 에러 시 세션 만료로 간주
      if (error instanceof Error && error.message.includes('401')) {
        console.warn('[AdminHeader] Session expired, redirecting to login')
      } else {
        console.error('[AdminHeader] Logout error:', error)
      }
      // 에러가 발생해도 로그인 페이지로 리다이렉트 (쿠키 정리)
      window.location.href = '/admin/login'
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 lg:px-8">
        {/* Left: Mobile menu + Breadcrumb */}
        <div className="flex items-center gap-4">
          <Sheet>
            <SheetTrigger className="lg:hidden inline-flex items-center justify-center size-9 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors" aria-label="메뉴 열기">
              <Menu className="size-5" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0 bg-white border-slate-200">
              <AdminSidebar />
            </SheetContent>
          </Sheet>

          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm" aria-label="현재 위치">
            <span className="text-slate-400">관리자</span>
            <ChevronRight className="size-4 text-slate-300" aria-hidden="true" />
            <span className="font-medium text-slate-900">{currentTitle}</span>
          </nav>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <Input
              placeholder="검색..."
              aria-label="관리자 페이지 검색"
              className="w-64 bg-slate-50 border-slate-200 pl-9 text-sm placeholder:text-slate-400 focus:bg-white focus:border-violet-300 focus:ring-violet-100"
            />
          </div>

          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative text-slate-500 hover:text-slate-700 hover:bg-slate-100" aria-label="알림 3개">
            <Bell className="size-5" aria-hidden="true" />
            <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-violet-500 text-[10px] font-bold text-white" aria-hidden="true">
              3
            </span>
          </Button>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger className="relative size-9 rounded-full p-0 hover:ring-2 hover:ring-violet-100 focus:outline-none focus:ring-2 focus:ring-violet-200" aria-label="사용자 메뉴">
              <Avatar className="size-9 border-2 border-violet-100">
                <AvatarFallback className="bg-gradient-to-br from-violet-500 to-violet-600 text-white text-sm font-semibold">
                  관
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-white border-slate-200 shadow-lg">
              <DropdownMenuLabel className="text-slate-500 font-normal">내 계정</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-100" />
              <DropdownMenuItem asChild className="text-slate-700 focus:bg-slate-50 focus:text-slate-900 cursor-pointer">
                <Link href="/">사이트로 이동</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-slate-100" />
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-red-600 focus:bg-red-50 focus:text-red-700 cursor-pointer"
              >
                <LogOut className="mr-2 size-4" aria-hidden="true" />
                로그아웃
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
