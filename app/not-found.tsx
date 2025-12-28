import Link from 'next/link'
import { Star, Sparkles, Home } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A] relative">
      {/* 배경 효과 */}
      <div className="absolute inset-0 stars-bg opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/50 to-[#0F0F1A]" />

      <div className="relative z-10 text-center">
        {/* 404 숫자 */}
        <div className="relative mb-6">
          <h1 className="text-8xl md:text-9xl font-bold text-gold-gradient" style={{ fontFamily: "'Noto Serif KR', serif" }}>
            404
          </h1>
          <div className="absolute inset-0 blur-2xl bg-[#C5A572]/20 -z-10" />
        </div>

        {/* 아이콘 */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <Star className="size-5 text-[#C5A572]/50" />
          <Sparkles className="size-8 text-[#C5A572]" />
          <Star className="size-5 text-[#C5A572]/50" />
        </div>

        {/* 타이틀 */}
        <h2 className="text-2xl md:text-3xl font-bold text-[#F5EFE6] mb-4" style={{ fontFamily: "'Noto Serif KR', serif" }}>
          페이지를 찾을 수 없습니다
        </h2>

        {/* 설명 */}
        <p className="text-[#9B9BAB] mb-8 max-w-md mx-auto">
          요청하신 페이지가 존재하지 않거나 이동되었습니다.
          <br />
          주소를 다시 확인해 주세요.
        </p>

        {/* 구분선 */}
        <div className="divider-gold max-w-xs mx-auto mb-8" />

        {/* 홈 버튼 */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 btn-gold px-8 py-4 rounded-xl font-bold text-lg"
        >
          <Home className="size-5" />
          홈으로 돌아가기
        </Link>

        {/* 하단 장식 */}
        <div className="mt-12 flex items-center justify-center gap-2">
          <div className="w-8 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
          <Star className="size-3 text-[#C5A572]/30" />
          <div className="w-8 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
        </div>
      </div>
    </div>
  )
}
