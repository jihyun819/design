/**
 * 내 설정 페이지
 *
 * /mypage/settings
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Bell,
  MessageCircle,
  Settings,
  Save,
  XCircle,
  Sparkles,
  Calendar,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import { Badge } from '@/components/ui-base/badge'
import { Skeleton } from '@/components/ui-base/skeleton'
import { Switch } from '@/components/ui-base/switch'
import { Input } from '@/components/ui-base/input'
import { Button } from '@/components/ui-base/button'
import { PageHeader } from '@/components/layout/PageHeader'
import { toast } from 'sonner'
import type { UserSettings, NotificationSettings } from '@/types/mypage'

export default function MySettingsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [error, setError] = useState<string | null>(null)

  // 편집 상태
  const [phone, setPhone] = useState('')
  const [notifications, setNotifications] = useState<NotificationSettings>({
    smsEnabled: true,
    kakaoEnabled: true,
  })

  // 변경 여부 추적
  const hasChanges = settings && (
    phone !== (settings.phone || '') ||
    notifications.smsEnabled !== settings.notifications.smsEnabled ||
    notifications.kakaoEnabled !== settings.notifications.kakaoEnabled
  )

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/mypage/settings')
        const json = await res.json()

        if (res.status === 401) {
          router.push('/?auth=true&redirect=/mypage/settings')
          return
        }

        if (!res.ok) {
          throw new Error(json.error || 'Failed to fetch settings')
        }

        setSettings(json.settings)
        setPhone(json.settings.phone || '')
        setNotifications(json.settings.notifications)
      } catch (err) {
        console.error('Fetch settings error:', err)
        setError(err instanceof Error ? err.message : '설정을 불러오는데 실패했습니다')
      } finally {
        setLoading(false)
      }
    }

    fetchSettings()
  }, [router])

  // 설정 저장
  const handleSave = async () => {
    if (!hasChanges) return

    setSaving(true)
    try {
      const res = await fetch('/api/mypage/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: phone || null,
          notifications,
        }),
      })

      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || '설정 변경에 실패했습니다')
      }

      toast.success('설정이 저장되었습니다')
      // 설정 상태 업데이트
      if (settings) {
        setSettings({
          ...settings,
          phone: phone || null,
          notifications,
        })
      }
    } catch (err) {
      console.error('Save settings error:', err)
      toast.error(err instanceof Error ? err.message : '설정 변경에 실패했습니다')
    } finally {
      setSaving(false)
    }
  }

  // 전화번호 포맷팅
  const formatPhoneInput = (value: string) => {
    // 숫자만 추출
    const numbers = value.replace(/[^0-9]/g, '')
    return numbers.slice(0, 11) // 최대 11자리
  }

  // 로딩
  if (loading) {
    return (
      <div className="min-h-screen bg-[#000000] flex justify-center">
        <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] relative">
          <div className="absolute inset-0 stars-bg opacity-30" />
          <PageHeader />
          <div className="px-4 py-6 relative z-10 space-y-4">
            <Skeleton className="h-8 w-48 bg-[#1A1A2E]" />
            <Skeleton className="h-32 w-full bg-[#1A1A2E]" />
            <Skeleton className="h-32 w-full bg-[#1A1A2E]" />
          </div>
        </div>
      </div>
    )
  }

  // 에러
  if (error) {
    return (
      <div className="min-h-screen bg-[#000000] flex justify-center">
        <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] relative">
          <PageHeader />
          <div className="px-4 py-6 relative z-10">
            <div className="bg-[#1A1A2E] rounded-2xl border border-red-500/30 p-6 text-center">
              <XCircle className="size-12 text-red-500 mx-auto mb-4" />
              <p className="text-[#F5EFE6]">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-[#C5A572] text-[#1A1A2E] rounded-lg font-medium"
              >
                다시 시도
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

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
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-full bg-gradient-to-br from-[#C5A572] to-[#D4B896] flex items-center justify-center">
                <Settings className="size-5 text-[#1A1A2E]" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#F5EFE6] font-serif-heading">
                  내 설정
                </h1>
                <p className="text-sm text-[#9B9BAB]">
                  계정 및 알림 설정 관리
                </p>
              </div>
            </div>
            <div className="mt-4 divider-gold" />
          </div>

          {/* 프로필 정보 */}
          <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-4 mb-4">
            <h2 className="text-sm font-medium text-[#C5A572] mb-4 flex items-center gap-2">
              <User className="size-4" />
              프로필 정보
            </h2>

            <div className="space-y-4">
              {/* 이름 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <User className="size-4 text-[#9B9BAB]" />
                  <span className="text-sm text-[#9B9BAB]">이름</span>
                </div>
                <span className="text-sm text-[#F5EFE6]">{settings?.name}</span>
              </div>

              {/* 이메일 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Mail className="size-4 text-[#9B9BAB]" />
                  <span className="text-sm text-[#9B9BAB]">이메일</span>
                </div>
                <span className="text-sm text-[#F5EFE6]">{settings?.email || '-'}</span>
              </div>

              {/* 로그인 방법 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-[#9B9BAB]">로그인 방법</span>
                </div>
                <Badge className="bg-[#C5A572]/10 text-[#C5A572] border-0">
                  {settings?.providerName}
                </Badge>
              </div>

              {/* 가입일 */}
              {settings?.createdAt && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Calendar className="size-4 text-[#9B9BAB]" />
                    <span className="text-sm text-[#9B9BAB]">가입일</span>
                  </div>
                  <span className="text-sm text-[#F5EFE6]">
                    {new Date(settings.createdAt).toLocaleDateString('ko-KR')}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 전화번호 */}
          <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-4 mb-4">
            <h2 className="text-sm font-medium text-[#C5A572] mb-4 flex items-center gap-2">
              <Phone className="size-4" />
              전화번호
            </h2>

            <div className="space-y-2">
              <Input
                type="tel"
                placeholder="01012345678"
                value={phone}
                onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                className="bg-[#0F0F1A] border-[#2D2D44] text-[#F5EFE6] placeholder:text-[#9B9BAB]/50 focus:border-[#C5A572]"
              />
              <p className="text-xs text-[#9B9BAB]">
                보고서 완료 알림, 기프티콘 수령에 사용됩니다
              </p>
            </div>
          </div>

          {/* 알림 설정 */}
          <div className="bg-[#1A1A2E] rounded-xl border border-[#C5A572]/20 p-4 mb-6">
            <h2 className="text-sm font-medium text-[#C5A572] mb-4 flex items-center gap-2">
              <Bell className="size-4" />
              알림 설정
            </h2>

            <div className="space-y-4">
              {/* SMS 알림 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MessageCircle className="size-4 text-[#9B9BAB]" />
                  <div>
                    <span className="text-sm text-[#F5EFE6]">SMS 알림</span>
                    <p className="text-xs text-[#9B9BAB]">보고서 완료 시 SMS 발송</p>
                  </div>
                </div>
                <Switch
                  checked={notifications.smsEnabled}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, smsEnabled: checked })
                  }
                  className="data-[state=checked]:bg-[#C5A572]"
                />
              </div>

              {/* 카카오톡 알림 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MessageCircle className="size-4 text-[#9B9BAB]" />
                  <div>
                    <span className="text-sm text-[#F5EFE6]">카카오톡 알림</span>
                    <p className="text-xs text-[#9B9BAB]">보고서 완료 시 알림톡 발송</p>
                  </div>
                </div>
                <Switch
                  checked={notifications.kakaoEnabled}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, kakaoEnabled: checked })
                  }
                  className="data-[state=checked]:bg-[#C5A572]"
                />
              </div>
            </div>
          </div>

          {/* 저장 버튼 */}
          <Button
            onClick={handleSave}
            disabled={!hasChanges || saving}
            className={`w-full py-4 rounded-xl font-medium ${
              hasChanges
                ? 'btn-gold'
                : 'bg-[#2D2D44] text-[#9B9BAB] cursor-not-allowed'
            }`}
          >
            {saving ? (
              '저장 중...'
            ) : (
              <>
                <Save className="size-5 mr-2" />
                변경사항 저장
              </>
            )}
          </Button>

          {/* 하단 장식 */}
          <div className="mt-8 flex items-center justify-center gap-2">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
            <Sparkles className="size-3 text-[#C5A572]/30" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
          </div>
        </div>
      </div>
    </div>
  )
}
