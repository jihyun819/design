'use client'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html>
      <body>
        <div className="min-h-screen bg-[#000000] flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <div className="bg-[#1A1A2E] rounded-2xl border border-red-500/30 p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                <span className="text-red-400 text-2xl">!</span>
              </div>
              <h2 className="text-xl font-bold text-[#F5EFE6] mb-2" style={{ fontFamily: "'Noto Serif KR', serif" }}>
                오류가 발생했습니다
              </h2>
              <p className="text-[#9B9BAB] mb-6">
                일시적인 오류가 발생했습니다. 페이지를 새로고침 해주세요.
              </p>
              <button
                onClick={() => reset()}
                className="w-full bg-gradient-to-r from-[#C5A572] to-[#D4B896] text-[#1A1A2E] py-3 rounded-xl font-medium"
              >
                다시 시도
              </button>
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}
