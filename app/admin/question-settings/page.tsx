'use client'

import { useEffect, useState } from 'react'
import { Settings, Save, Loader2, Gift, BarChart3, AlertCircle } from 'lucide-react'

interface PointSetting {
  id: string
  setting_type: 'per_question' | 'session_complete' | 'category_bonus'
  points_amount: number
  is_active: boolean
  description: string | null
}

interface QuestionStatistic {
  question_category: string
  day_master: string
  hypothesis_type: string
  response_distribution: Record<string, number>
  sample_size: number
  model_version: string
}

const SETTING_LABELS: Record<string, string> = {
  per_question: '질문당 포인트',
  session_complete: '세션 완료 보너스',
  category_bonus: '카테고리 보너스',
}

export default function QuestionSettingsPage() {
  const [settings, setSettings] = useState<PointSetting[]>([])
  const [statistics, setStatistics] = useState<QuestionStatistic[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // 설정 및 통계 로드
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)

        // 포인트 설정 로드
        const settingsRes = await fetch('/api/admin/question-settings')
        if (settingsRes.ok) {
          const settingsData = await settingsRes.json()
          if (settingsData.success) {
            setSettings(settingsData.settings)
          }
        }

        // 통계 로드
        const statsRes = await fetch('/api/admin/question-settings/statistics')
        if (statsRes.ok) {
          const statsData = await statsRes.json()
          if (statsData.success) {
            setStatistics(statsData.statistics)
          }
        }
      } catch (err) {
        setError('데이터를 불러오는데 실패했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  // 설정 저장
  const handleSave = async () => {
    try {
      setIsSaving(true)
      setError(null)

      const res = await fetch('/api/admin/question-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings }),
      })

      if (res.ok) {
        const data = await res.json()
        if (data.success) {
          setSuccessMessage('설정이 저장되었습니다.')
          setTimeout(() => setSuccessMessage(null), 3000)
        } else {
          throw new Error(data.error)
        }
      } else {
        throw new Error('저장 실패')
      }
    } catch (err) {
      setError('설정 저장에 실패했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  // 포인트 값 변경
  const handlePointsChange = (id: string, value: number) => {
    setSettings((prev) =>
      prev.map((s) => (s.id === id ? { ...s, points_amount: value } : s))
    )
  }

  // 활성화 토글
  const handleActiveToggle = (id: string) => {
    setSettings((prev) =>
      prev.map((s) => (s.id === id ? { ...s, is_active: !s.is_active } : s))
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F0F1A]">
        <div className="flex items-center gap-3 text-[#9B9BAB]">
          <Loader2 className="size-6 animate-spin" />
          <span>로딩 중...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0F0F1A] p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* 헤더 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Settings className="size-6 text-[#C5A572]" />
            <h1 className="text-xl font-bold text-[#F5EFE6]">질문 응답 포인트 설정</h1>
          </div>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="btn-gold px-4 py-2 rounded-lg flex items-center gap-2"
          >
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            저장
          </button>
        </div>

        {/* 알림 메시지 */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-center gap-3">
            <AlertCircle className="size-5 text-red-400" />
            <span className="text-red-400">{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 flex items-center gap-3">
            <Gift className="size-5 text-green-400" />
            <span className="text-green-400">{successMessage}</span>
          </div>
        )}

        {/* 포인트 설정 카드 */}
        <div className="card-mystic">
          <div className="px-6 py-4 bg-gradient-to-r from-[#1A1A2E] via-[#2D2D44] to-[#1A1A2E]">
            <div className="flex items-center gap-2">
              <Gift className="size-4 text-[#C5A572]" />
              <h2 className="text-sm font-medium text-[#D4B896]">포인트 설정</h2>
            </div>
          </div>
          <div className="divider-gold" />
          <div className="p-6 space-y-4">
            {settings.length === 0 ? (
              <p className="text-[#9B9BAB] text-center py-4">설정이 없습니다.</p>
            ) : (
              settings.map((setting) => (
                <div
                  key={setting.id}
                  className={`
                    p-4 rounded-lg border transition-all
                    ${setting.is_active
                      ? 'bg-[#1A1A2E] border-[#C5A572]/30'
                      : 'bg-[#1A1A2E]/50 border-[#2D2D44] opacity-60'
                    }
                  `}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="text-[#F5EFE6] font-medium">
                        {SETTING_LABELS[setting.setting_type] || setting.setting_type}
                      </h3>
                      {setting.description && (
                        <p className="text-xs text-[#9B9BAB] mt-1">{setting.description}</p>
                      )}
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={setting.is_active}
                        onChange={() => handleActiveToggle(setting.id)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-[#2D2D44] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#C5A572]"></div>
                    </label>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      value={setting.points_amount}
                      onChange={(e) =>
                        handlePointsChange(setting.id, parseInt(e.target.value) || 0)
                      }
                      min={0}
                      max={1000}
                      className="w-24 px-3 py-2 rounded-lg bg-[#2D2D44] border border-[#C5A572]/20 text-[#F5EFE6] text-center focus:outline-none focus:border-[#C5A572]"
                    />
                    <span className="text-[#9B9BAB]">포인트</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 통계 카드 */}
        <div className="card-mystic">
          <div className="px-6 py-4 bg-gradient-to-r from-[#1A1A2E] via-[#2D2D44] to-[#1A1A2E]">
            <div className="flex items-center gap-2">
              <BarChart3 className="size-4 text-[#C5A572]" />
              <h2 className="text-sm font-medium text-[#D4B896]">응답 통계</h2>
              <span className="text-xs text-[#9B9BAB]">({statistics.length}개)</span>
            </div>
          </div>
          <div className="divider-gold" />
          <div className="p-6">
            {statistics.length === 0 ? (
              <p className="text-[#9B9BAB] text-center py-4">아직 통계 데이터가 없습니다.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#2D2D44]">
                      <th className="text-left py-3 px-2 text-[#9B9BAB] font-medium">카테고리</th>
                      <th className="text-left py-3 px-2 text-[#9B9BAB] font-medium">일주</th>
                      <th className="text-left py-3 px-2 text-[#9B9BAB] font-medium">가설</th>
                      <th className="text-center py-3 px-2 text-[#9B9BAB] font-medium">샘플</th>
                      <th className="text-left py-3 px-2 text-[#9B9BAB] font-medium">분포</th>
                    </tr>
                  </thead>
                  <tbody>
                    {statistics.slice(0, 20).map((stat, idx) => (
                      <tr key={idx} className="border-b border-[#2D2D44]/50">
                        <td className="py-3 px-2 text-[#F5EFE6]">{stat.question_category}</td>
                        <td className="py-3 px-2 text-[#D4B896]">{stat.day_master || '-'}</td>
                        <td className="py-3 px-2 text-[#9B9BAB]">{stat.hypothesis_type || '-'}</td>
                        <td className="py-3 px-2 text-center">
                          <span
                            className={`
                            px-2 py-0.5 rounded-full text-xs
                            ${stat.sample_size > 0 ? 'bg-green-500/20 text-green-400' : 'bg-[#2D2D44] text-[#9B9BAB]'}
                          `}
                          >
                            {stat.sample_size}
                          </span>
                        </td>
                        <td className="py-3 px-2">
                          <div className="flex gap-1">
                            {Object.entries(stat.response_distribution || {}).map(([key, value]) => (
                              <span key={key} className="text-xs text-[#9B9BAB]">
                                {key}: {value}%
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
