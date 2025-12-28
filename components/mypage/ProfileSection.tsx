'use client'

import { useEffect, useState } from 'react'
import { User, Link2 } from 'lucide-react'

interface UserProfile {
  id: string
  name: string
  email: string | null
  provider: string | null
  providerName: string
  createdAt: string | null
}

interface ProfileSectionProps {
  onProfileLoaded?: (profile: UserProfile) => void
}

export function ProfileSection({ onProfileLoaded }: ProfileSectionProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch('/api/mypage/profile')

        if (!response.ok) {
          throw new Error('프로필을 불러오는데 실패했습니다.')
        }

        const data = await response.json()

        if (data.success) {
          setProfile(data.profile)
          onProfileLoaded?.(data.profile)
        } else {
          throw new Error(data.error || '프로필을 불러오는데 실패했습니다.')
        }
      } catch (err) {
        console.error('Profile fetch error:', err)
        setError(err instanceof Error ? err.message : '오류가 발생했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfile()
  }, [onProfileLoaded])

  if (isLoading) {
    return (
      <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-3">
        <div className="animate-pulse flex items-center gap-3">
          <div className="size-10 rounded-full bg-[#2D2D44]" />
          <div className="flex-1 space-y-1">
            <div className="h-4 w-24 bg-[#2D2D44] rounded" />
            <div className="h-3 w-32 bg-[#2D2D44] rounded" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-3">
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    )
  }

  if (!profile) {
    return null
  }

  // Provider 배지 색상
  const providerStyles: Record<string, { bg: string; text: string }> = {
    google: { bg: 'bg-red-500/10', text: 'text-red-400' },
    kakao: { bg: 'bg-yellow-500/10', text: 'text-yellow-400' },
    naver: { bg: 'bg-green-500/10', text: 'text-green-400' },
    email: { bg: 'bg-[#2D2D44]', text: 'text-[#9B9BAB]' },
  }

  const style = providerStyles[profile.provider || 'email']

  return (
    <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-3">
      <div className="flex items-center gap-3">
        {/* 아바타 */}
        <div className="size-10 rounded-full bg-gradient-to-br from-[#C5A572]/20 to-[#D4B896]/20 border border-[#C5A572]/30 flex items-center justify-center flex-shrink-0">
          <User className="size-5 text-[#C5A572]" />
        </div>

        {/* 정보 */}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-[#F5EFE6] truncate">{profile.name}</p>
          <p className="text-xs text-[#9B9BAB] truncate">
            {profile.email || `${profile.providerName} 계정`}
          </p>
        </div>

        {/* 로그인 방식 배지 */}
        <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${style.bg} flex-shrink-0`}>
          <Link2 className={`size-3 ${style.text}`} />
          <span className={`text-xs ${style.text}`}>{profile.providerName}</span>
        </div>
      </div>
    </div>
  )
}
