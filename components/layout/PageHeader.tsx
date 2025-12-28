'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { MobileNav } from '@/components/layout/MobileNav'

interface PageHeaderProps {
  /**
   * 로고 텍스트 (기본: "럭키베리")
   */
  logoText?: string
}

/**
 * 페이지 헤더 컴포넌트
 * 
 * MobileNav를 포함하는 공통 헤더입니다.
 * Server Component에서 사용 가능하도록 Client Component로 분리했습니다.
 */
export function PageHeader({ logoText = '럭키베리' }: PageHeaderProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Next.js layout router가 완전히 마운트된 후에 MobileNav 렌더링
    setMounted(true)
  }, [])

  return (
    <header className="sticky top-0 z-40 bg-[#1A1A2E]/95 backdrop-blur-md border-b border-[#C5A572]/20">
      <div className="px-4 py-3 flex items-center justify-between">
        {/* 로고 */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold bg-gradient-to-r from-[#C5A572] to-[#D4B896] bg-clip-text text-transparent">
            {logoText}
          </span>
        </Link>

        {/* 햄버거 메뉴 - 클라이언트에서만 렌더링 */}
        {mounted && <MobileNav />}
      </div>
    </header>
  )
}

