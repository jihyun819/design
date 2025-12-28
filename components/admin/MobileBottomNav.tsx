'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Settings, Package, Star, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui-base/sheet'
import { AdminSidebar } from './AdminSidebar'

const navItems = [
  { icon: LayoutDashboard, label: '대시보드', href: '/admin/dashboard' },
  { icon: Settings, label: '설정', href: '/admin/settings' },
  { icon: Package, label: '상품', href: '/admin/products' },
  { icon: Star, label: '리뷰', href: '/admin/reviews' },
]

export function MobileBottomNav() {
  const pathname = usePathname()

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden">
      <div className="grid grid-cols-5 py-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 py-2 transition-colors',
                isActive ? 'text-violet-600' : 'text-slate-400'
              )}
            >
              <item.icon className="size-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          )
        })}

        {/* More button with Sheet */}
        <Sheet>
          <SheetTrigger className="flex flex-col items-center gap-1 py-2 text-slate-400 hover:text-slate-600 transition-colors">
            <MoreHorizontal className="size-5" />
            <span className="text-[10px] font-medium">더보기</span>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[70vh] bg-white border-slate-200">
            <AdminSidebar />
          </SheetContent>
        </Sheet>
      </div>
    </div>
  )
}
