'use client'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { ReferralSection } from '@/components/referral'
import { PageHeader } from '@/components/layout/PageHeader'

export default function ReferralPage() {
  return (
    <div className="min-h-screen bg-[#000000] flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] relative">
        <div className="absolute inset-0 stars-bg opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />

        <PageHeader />

        <div className="px-4 py-6 relative z-10">
          {/* 헤더 */}
          <div className="mb-6">
            <Link
              href="/mypage"
              className="inline-flex items-center gap-2 text-[#9B9BAB] hover:text-[#F5EFE6] transition-colors mb-4"
            >
              <ArrowLeft className="size-4" />
              <span>마이페이지</span>
            </Link>
            <h1 className="text-xl font-bold text-[#F5EFE6] font-serif-heading">
              친구 초대
            </h1>
            <p className="text-sm text-[#9B9BAB] mt-1">
              친구에게 럭키베리를 소개하고 포인트를 받으세요
            </p>
            <div className="mt-4 divider-gold" />
          </div>

          {/* 친구 초대 섹션 */}
          <ReferralSection className="border border-[#C5A572]/20" />
        </div>
      </div>
    </div>
  )
}
