'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-[#000000] flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] relative">
        <div className="absolute inset-0 stars-bg opacity-40" />

        {/* 헤더 - 로고 */}
        <header className="sticky top-0 z-40 bg-[#1A1A2E]/95 backdrop-blur-md border-b border-[#C5A572]/20">
          <div className="px-4 py-3 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-bold bg-gradient-to-r from-[#C5A572] to-[#D4B896] bg-clip-text text-transparent">
                럭키베리
              </span>
            </Link>
          </div>
        </header>

        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="w-full relative z-10">
            <div className="bg-[#1A1A2E] rounded-2xl border border-red-500/30 p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                <span className="text-red-400 text-2xl">!</span>
              </div>
              <h2 className="text-xl font-bold text-[#F5EFE6] mb-2" style={{ fontFamily: "'Noto Serif KR', serif" }}>
                오류가 발생했습니다
              </h2>
              <p className="text-[#9B9BAB] mb-6">
                일시적인 오류가 발생했습니다. 다시 시도해주세요.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => reset()}
                  className="flex-1 btn-gold py-3 rounded-xl font-medium"
                >
                  다시 시도
                </button>
                <Link href="/" className="flex-1">
                  <button className="w-full btn-navy py-3 rounded-xl font-medium">
                    홈으로
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
