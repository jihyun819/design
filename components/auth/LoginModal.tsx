'use client'

import { Suspense, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui-base/dialog'
import { SocialLoginButton } from './SocialLoginButton'
import { Button } from '@/components/ui-base/button'
import { createClientSupabaseClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface LoginModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

function LoginButtons() {
  const [showTestForm, setShowTestForm] = useState(false)
  const [testEmail, setTestEmail] = useState('')
  const [testPassword, setTestPassword] = useState('')
  const [isTestLoading, setIsTestLoading] = useState(false)
  const router = useRouter()
  const supabase = createClientSupabaseClient()

  const handleTestLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsTestLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: testEmail,
        password: testPassword,
      })

      if (error) {
        toast.error('테스트 로그인 실패: ' + error.message)
        return
      }

      toast.success('테스트 계정으로 로그인되었습니다')
      router.refresh()
      window.location.reload()
    } catch (err) {
      toast.error('로그인 중 오류가 발생했습니다')
    } finally {
      setIsTestLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <SocialLoginButton provider="kakao" />
      <SocialLoginButton provider="naver" />
      <SocialLoginButton provider="google" />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-[#C5A572]/20" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-[#0D0D1A] px-2 text-[#F5EFE6]/40">
            테스트 전용
          </span>
        </div>
      </div>

      {showTestForm ? (
        <form onSubmit={handleTestLogin} className="space-y-3">
          <input
            type="email"
            placeholder="이메일"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            className="w-full px-4 py-3 bg-[#1A1A2E] border border-[#C5A572]/30 rounded-xl text-[#F5EFE6] placeholder:text-[#F5EFE6]/40 focus:outline-none focus:border-[#C5A572] transition-colors"
            required
          />
          <input
            type="password"
            placeholder="비밀번호"
            value={testPassword}
            onChange={(e) => setTestPassword(e.target.value)}
            className="w-full px-4 py-3 bg-[#1A1A2E] border border-[#C5A572]/30 rounded-xl text-[#F5EFE6] placeholder:text-[#F5EFE6]/40 focus:outline-none focus:border-[#C5A572] transition-colors"
            required
          />
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={() => setShowTestForm(false)}
              className="flex-1 h-12 bg-[#1A1A2E] hover:bg-[#252540] text-[#F5EFE6] border border-[#C5A572]/30 rounded-xl font-medium transition-all"
            >
              취소
            </Button>
            <Button
              type="submit"
              disabled={isTestLoading}
              className="flex-1 h-12 bg-gradient-to-r from-[#C5A572] to-[#D4B896] hover:from-[#D4B896] hover:to-[#C5A572] text-[#1A1A2E] rounded-xl font-medium transition-all"
            >
              {isTestLoading ? '로그인 중...' : '로그인'}
            </Button>
          </div>
        </form>
      ) : (
        <Button
          onClick={() => setShowTestForm(true)}
          className="w-full h-14 bg-[#1A1A2E] hover:bg-[#252540] text-[#F5EFE6] border border-[#C5A572]/30 rounded-xl font-medium transition-all"
        >
          🧪 테스트 계정으로 로그인
        </Button>
      )}
    </div>
  )
}

export function LoginModal({ open, onOpenChange }: LoginModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent variant="dark" className="sm:max-w-md bg-[#0D0D1A]">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold text-[#F5EFE6]">
            로그인
          </DialogTitle>
          <p className="text-center text-[#F5EFE6]/60 text-sm mt-2">
            SNS 계정으로 간편하게 로그인하세요
          </p>
        </DialogHeader>

        <div className="mt-6">
          <Suspense fallback={
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 bg-[#1A1A2E]/50 rounded-xl animate-pulse" />
              ))}
            </div>
          }>
            <LoginButtons />
          </Suspense>
        </div>

        <p className="text-center text-[#F5EFE6]/40 text-xs mt-6">
          로그인 시 서비스 이용약관 및 개인정보 처리방침에 동의합니다
        </p>
      </DialogContent>
    </Dialog>
  )
}
