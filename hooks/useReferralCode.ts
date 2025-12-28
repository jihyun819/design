'use client'

/**
 * useReferralCode Hook
 *
 * 쿠키에서 레퍼럴 코드를 읽고, 로그인 후 자동 적용을 처리하는 훅
 */

import { useState, useEffect, useCallback } from 'react'

const REFERRAL_COOKIE_NAME = 'referral_code'

export interface UseReferralCodeReturn {
  referralCode: string | null
  isApplying: boolean
  applyError: string | null
  applyReferralCode: () => Promise<boolean>
  clearReferralCode: () => void
}

export function useReferralCode(): UseReferralCodeReturn {
  const [referralCode, setReferralCode] = useState<string | null>(null)
  const [isApplying, setIsApplying] = useState(false)
  const [applyError, setApplyError] = useState<string | null>(null)

  // 쿠키에서 레퍼럴 코드 읽기
  useEffect(() => {
    const code = getCookie(REFERRAL_COOKIE_NAME)
    if (code) {
      setReferralCode(code)
    }
  }, [])

  // 레퍼럴 코드 적용
  const applyReferralCode = useCallback(async (): Promise<boolean> => {
    if (!referralCode) return false

    setIsApplying(true)
    setApplyError(null)

    try {
      const response = await fetch('/api/referral/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: referralCode }),
      })

      const data = await response.json()

      if (!response.ok) {
        // 이미 사용했거나 자기 코드인 경우 쿠키 삭제
        if (data.code === 'ALREADY_USED_CODE' || data.code === 'SELF_REFERRAL') {
          deleteCookie(REFERRAL_COOKIE_NAME)
          setReferralCode(null)
        }
        setApplyError(data.error || '레퍼럴 코드 적용 실패')
        return false
      }

      // 성공 시 쿠키 삭제
      deleteCookie(REFERRAL_COOKIE_NAME)
      setReferralCode(null)
      return true
    } catch (error) {
      setApplyError('레퍼럴 코드 적용 중 오류가 발생했습니다')
      return false
    } finally {
      setIsApplying(false)
    }
  }, [referralCode])

  // 레퍼럴 코드 쿠키 삭제
  const clearReferralCode = useCallback(() => {
    deleteCookie(REFERRAL_COOKIE_NAME)
    setReferralCode(null)
  }, [])

  return {
    referralCode,
    isApplying,
    applyError,
    applyReferralCode,
    clearReferralCode,
  }
}

// Cookie 유틸리티
function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null

  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) {
    return parts.pop()?.split(';').shift() || null
  }
  return null
}

function deleteCookie(name: string): void {
  if (typeof document === 'undefined') return
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
}
