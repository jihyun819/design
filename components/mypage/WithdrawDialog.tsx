'use client'

import { useState } from 'react'
import { TriangleAlert } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { Button } from '@/components/ui-base/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui-base/dialog'
import { Input } from '@/components/ui-base/input'

import { createClientSupabaseClient } from '@/lib/supabase/client'

interface WithdrawDialogProps {
  userName?: string
}

export function WithdrawDialog({ userName }: WithdrawDialogProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const CONFIRM_TEXT = '탈퇴합니다'

  const handleWithdraw = async () => {
    if (confirmText !== CONFIRM_TEXT) {
      setError(`"${CONFIRM_TEXT}"를 정확히 입력해주세요.`)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/auth/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || '탈퇴 처리에 실패했습니다.')
      }

      // Supabase 로그아웃
      const supabase = createClientSupabaseClient()
      await supabase.auth.signOut()

      // NextAuth 로그아웃
      await signOut({ redirect: false })

      // 홈으로 리다이렉트
      router.push('/')
    } catch (err) {
      console.error('Withdraw error:', err)
      setError(err instanceof Error ? err.message : '오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open)
    if (!open) {
      setConfirmText('')
      setError(null)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button className="text-xs text-[#9B9BAB] hover:text-[#F5EFE6] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F1A] rounded px-2 py-1 min-h-[44px]">
          회원 탈퇴
        </button>
      </DialogTrigger>
      <DialogContent variant="dark" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-400">
            <TriangleAlert className="size-5" />
            회원 탈퇴
          </DialogTitle>
          <DialogDescription className="text-left space-y-2 text-[#9B9BAB]">
            <p>
              {userName ? `${userName}님, ` : ''}정말 탈퇴하시겠습니까?
            </p>
            <p className="text-red-400 font-medium">
              탈퇴 시 다음 정보가 삭제됩니다:
            </p>
            <ul className="list-disc list-inside text-sm space-y-1 text-[#9B9BAB]">
              <li>계정 정보 (이름, 이메일)</li>
              <li>작성한 리뷰 (익명화 처리)</li>
              <li>구매한 보고서 열람 권한</li>
            </ul>
            <p className="text-xs text-[#9B9BAB]/70 mt-2">
              * 결제 내역은 관련 법령에 따라 일정 기간 보관됩니다.
            </p>
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <p className="text-sm text-[#9B9BAB] mb-2">
            탈퇴를 진행하려면 <strong className="text-[#F5EFE6]">"{CONFIRM_TEXT}"</strong>를 입력해주세요.
          </p>
          <Input
            variant="dark"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={CONFIRM_TEXT}
            disabled={isLoading}
          />
          {error && (
            <p className="text-red-500 text-sm mt-2">{error}</p>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isLoading}
          >
            취소
          </Button>
          <Button
            variant="destructive"
            onClick={handleWithdraw}
            disabled={isLoading || confirmText !== CONFIRM_TEXT}
          >
            {isLoading ? '처리 중...' : '탈퇴하기'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
