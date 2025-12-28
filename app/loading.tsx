/**
 * 글로벌 로딩 UI
 * 페이지 전환 시 표시되는 로딩 스피너 + 텍스트
 * 프로젝트 테마 (금색 #C5A572, #D4B896) 적용
 */
export default function Loading() {
  return (
    <div className="min-h-screen bg-[#0F0F1A] flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        {/* 골드 스피너 */}
        <div className="relative">
          {/* 외부 링 */}
          <div className="w-16 h-16 rounded-full border-4 border-[#C5A572]/20" />
          {/* 회전하는 링 */}
          <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-[#C5A572] animate-spin" />
          {/* 내부 글로우 */}
          <div className="absolute inset-2 rounded-full bg-gradient-to-br from-[#C5A572]/10 to-[#D4B896]/5" />
        </div>

        {/* 로딩 텍스트 */}
        <div className="text-center space-y-2">
          <p className="text-lg font-semibold bg-gradient-to-r from-[#C5A572] to-[#D4B896] bg-clip-text text-transparent">
            로딩 중...
          </p>
          <p className="text-sm text-[#9B9BAB]">
            잠시만 기다려주세요
          </p>
        </div>

        {/* 하단 데코레이션 - 펄스 효과 */}
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[#C5A572] animate-pulse" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 rounded-full bg-[#C5A572] animate-pulse" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 rounded-full bg-[#C5A572] animate-pulse" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  )
}
