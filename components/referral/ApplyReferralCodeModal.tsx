'use client'

/**
 * ApplyReferralCodeModal Component
 *
 * 초대 코드 입력 모달 (피초대자용)
 */

import { useState } from 'react'
import { X, Gift, Loader2 } from 'lucide-react'

interface ApplyReferralCodeModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: (discountAmount: number) => void
}

export function ApplyReferralCodeModal({
  isOpen,
  onClose,
  onSuccess,
}: ApplyReferralCodeModalProps) {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ discountAmount: number; message: string } | null>(null)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) {
      setError('초대 코드를 입력해주세요')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/referral/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim().toUpperCase() }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || '초대 코드 적용에 실패했습니다')
        return
      }

      setSuccess({
        discountAmount: data.discountAmount,
        message: data.message,
      })

      onSuccess?.(data.discountAmount)

      // 2초 후 자동 닫기
      setTimeout(() => {
        onClose()
      }, 2000)
    } catch (e) {
      setError('서버 오류가 발생했습니다')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-[#1A1A2E] rounded-xl p-6 w-full max-w-md mx-4 relative">
        {/* 닫기 버튼 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {/* 헤더 */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-[#C5A572]/20 rounded-full flex items-center justify-center">
            <Gift className="w-6 h-6 text-[#C5A572]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">친구 초대 코드</h2>
            <p className="text-sm text-gray-400">코드 입력하고 3,000원 할인 받으세요!</p>
          </div>
        </div>

        {success ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Gift className="w-8 h-8 text-green-400" />
            </div>
            <p className="text-lg font-semibold text-white mb-2">
              {success.discountAmount.toLocaleString()}원 할인 적용!
            </p>
            <p className="text-sm text-gray-400">{success.message}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="초대 코드 입력 (예: ABC12345)"
                maxLength={8}
                className="w-full px-4 py-3 bg-[#0D0D1A] border border-gray-700 rounded-lg text-white text-center text-xl font-mono tracking-wider placeholder:text-gray-500 focus:outline-none focus:border-[#C5A572]"
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm text-center mb-4">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#C5A572] hover:bg-[#D4B483] disabled:bg-gray-600 text-[#0D0D1A] font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  확인 중...
                </>
              ) : (
                '할인 받기'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
