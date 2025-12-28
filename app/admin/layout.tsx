import { ReactNode } from 'react'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import * as jose from 'jose'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { MobileBottomNav } from '@/components/admin/MobileBottomNav'
import { JWT_SECRET, JWT_ISSUER, JWT_AUDIENCE } from '@/lib/auth/admin-jwt'

export const dynamic = 'force-dynamic'

interface AdminLayoutProps {
  children: ReactNode
}

/**
 * 토큰 유효성 검증
 */
async function verifyToken(token: string): Promise<boolean> {
  try {
    await jose.jwtVerify(token, JWT_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    })
    return true
  } catch {
    return false
  }
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  // 현재 경로 확인 (로그인 페이지는 인증 체크 스킵)
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') || ''

  // 로그인 페이지는 인증 체크 스킵 (pathname만 확인 - referer는 이전 페이지 경로라 오작동 유발)
  const isLoginPage = pathname.includes('/login')

  if (isLoginPage) {
    return <>{children}</>
  }

  const cookieStore = await cookies()
  const adminSession = cookieStore.get('admin-session')

  // 세션이 없거나 유효하지 않으면 로그인 페이지로
  // 난독화 경로로 리다이렉트하여 URL 노출 방지
  if (!adminSession) {
    redirect('/ctrl-8k3x9z/login')
  }

  const isValid = await verifyToken(adminSession.value)
  if (!isValid) {
    redirect('/ctrl-8k3x9z/login')
  }

  // 인증된 사용자 - 전체 레이아웃 표시 (라이트 모드 강제)
  return (
    <div className="min-h-screen bg-slate-50 admin-light">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 lg:block">
        <AdminSidebar />
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Header */}
        <AdminHeader />

        {/* Page Content */}
        <main className="p-4 pb-24 lg:p-8 lg:pb-8">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </div>
  )
}
