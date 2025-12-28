'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Settings, Tag, LayoutTemplate, Image, HelpCircle, Bell, Star, ExternalLink, FileText, Users, CreditCard, FileBarChart, Coins, Gift, Eye, ShoppingBag, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui-base/avatar'

// Navigation Groups with icons
const navGroups = [
  {
    title: '개요',
    items: [
      { title: '대시보드', href: '/admin/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: '설정',
    items: [
      { title: '사이트 설정', href: '/admin/settings', icon: Settings },
      { title: '상품 관리', href: '/admin/categories', icon: Tag },
      { title: '브랜드 매핑', href: '/admin/brands', icon: Gift },
      { title: '랜딩 섹션', href: '/admin/landing-sections', icon: LayoutTemplate },
      { title: '프로모션 팝업', href: '/admin/popups', icon: Image },
      { title: '선택 질문', href: '/admin/questions', icon: HelpCircle },
      { title: '알림 템플릿', href: '/admin/notifications', icon: Bell },
    ],
  },
  {
    title: '리뷰',
    items: [
      { title: '사용자 리뷰', href: '/admin/reviews', icon: Star },
      { title: '블로그 리뷰', href: '/admin/blog-reviews', icon: ExternalLink },
    ],
  },
  {
    title: '콘텐츠',
    items: [
      { title: '블로그', href: '/admin/blog', icon: FileText },
      { title: '럭키상점', href: '/admin/lucky-shop', icon: ShoppingBag },
    ],
  },
  {
    title: '데이터',
    items: [
      { title: '사용자', href: '/admin/users', icon: Users },
      { title: '결제 내역', href: '/admin/payments', icon: CreditCard },
      { title: '보고서', href: '/admin/reports', icon: FileBarChart },
      { title: '보고서 프리뷰', href: '/admin/preview-report', icon: Eye },
      { title: '포인트 관리', href: '/admin/points', icon: Coins },
      { title: '보안 관리', href: '/admin/security', icon: Shield },
    ],
  },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-6">
        <Link href="/admin/dashboard" className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 shadow-lg shadow-violet-200">
            <Star className="size-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">럭키베리</h1>
            <p className="text-[10px] text-slate-400 tracking-wider uppercase">Admin Console</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        {navGroups.map((group) => (
          <div key={group.title}>
            <h2 className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {group.title}
            </h2>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                      isActive
                        ? 'bg-violet-50 text-violet-700 border-l-2 border-violet-500 pl-[10px]'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    )}
                  >
                    <Icon className={cn("size-4", isActive && "text-violet-600")} />
                    {item.title}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-100 p-4">
        <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
          <Avatar className="size-8 border-2 border-violet-100">
            <AvatarFallback className="bg-violet-100 text-violet-700 text-xs font-semibold">관</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">관리자</p>
            <p className="text-xs text-slate-500 truncate">v1.0.0</p>
          </div>
        </div>
      </div>
    </div>
  )
}
