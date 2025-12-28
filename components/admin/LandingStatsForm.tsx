/**
 * LandingStatsForm Component
 *
 * 랜딩 페이지 통계 설정 폼
 * - 누적 사용자 수, 평균 별점, 만족도 등 통계 숫자 관리
 * - 모든 하드코딩된 숫자를 중앙에서 관리
 */

'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui-base/card'
import { Label } from '@/components/ui-base/label'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { BarChart3, Loader2, Save, Users, Star, TrendingUp, Clock, Award } from 'lucide-react'
import { toast } from 'sonner'
import { adminApi } from '@/lib/api-client'
import type { LandingStatsSettings } from '@/types/database'

interface LandingStatsFormProps {
  initialSettings: LandingStatsSettings
}

// 기본값
const DEFAULT_STATS: LandingStatsSettings = {
  total_users: 2847,
  average_rating: 4.8,
  satisfaction_rate: 97,
  remaining_slots: 73,
  total_slots: 500,
  purchased_count: 427,
  average_generation_time: '3분 42초',
  experience_years: 15,
}

export function LandingStatsForm({ initialSettings }: LandingStatsFormProps) {
  const [stats, setStats] = useState<LandingStatsSettings>({
    ...DEFAULT_STATS,
    ...initialSettings,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (key: keyof LandingStatsSettings, value: string | number) => {
    setStats((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      setIsSubmitting(true)

      const response = await adminApi.put('/api/admin/settings/landing-stats', stats)

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to save settings')
      }

      toast.success('랜딩 통계 설정이 저장되었습니다.')
    } catch (error) {
      console.error('Save error:', error)
      toast.error(error instanceof Error ? error.message : '저장 중 오류가 발생했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="border-slate-200 bg-white">
      <CardHeader>
        <div className="flex items-center gap-2">
          <BarChart3 className="size-5 text-emerald-600" />
          <CardTitle className="text-slate-800">랜딩 페이지 통계</CardTitle>
        </div>
        <CardDescription className="text-slate-500">
          랜딩 페이지에 표시되는 통계 숫자를 관리합니다.
          여러 섹션에서 공통으로 사용되는 숫자를 한 곳에서 관리할 수 있습니다.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 사용자 통계 그룹 */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Users className="size-4 text-blue-500" />
              사용자 통계
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-700">누적 사용자 수</Label>
                <Input
                  type="number"
                  value={stats.total_users}
                  onChange={(e) => handleChange('total_users', parseInt(e.target.value) || 0)}
                  className="bg-white text-slate-900"
                  min={0}
                />
                <p className="text-xs text-slate-500">예: 2847 → "2,847명"</p>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700">구매자 수</Label>
                <Input
                  type="number"
                  value={stats.purchased_count}
                  onChange={(e) => handleChange('purchased_count', parseInt(e.target.value) || 0)}
                  className="bg-white text-slate-900"
                  min={0}
                />
                <p className="text-xs text-slate-500">선착순 구매한 인원</p>
              </div>
            </div>
          </div>

          {/* 만족도 통계 그룹 */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Star className="size-4 text-yellow-500" />
              만족도 통계
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-700">평균 별점</Label>
                <Input
                  type="number"
                  value={stats.average_rating}
                  onChange={(e) => handleChange('average_rating', parseFloat(e.target.value) || 0)}
                  className="bg-white text-slate-900"
                  min={0}
                  max={5}
                  step={0.1}
                />
                <p className="text-xs text-slate-500">0.0 ~ 5.0 (예: 4.8)</p>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700">만족도 (%)</Label>
                <Input
                  type="number"
                  value={stats.satisfaction_rate}
                  onChange={(e) => handleChange('satisfaction_rate', parseInt(e.target.value) || 0)}
                  className="bg-white text-slate-900"
                  min={0}
                  max={100}
                />
                <p className="text-xs text-slate-500">0 ~ 100 (예: 97)</p>
              </div>
            </div>
          </div>

          {/* 선착순 통계 그룹 */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <TrendingUp className="size-4 text-red-500" />
              선착순 혜택
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-700">총 자리 수</Label>
                <Input
                  type="number"
                  value={stats.total_slots}
                  onChange={(e) => handleChange('total_slots', parseInt(e.target.value) || 0)}
                  className="bg-white text-slate-900"
                  min={0}
                />
                <p className="text-xs text-slate-500">선착순 총 인원 (예: 500)</p>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700">남은 자리</Label>
                <Input
                  type="number"
                  value={stats.remaining_slots}
                  onChange={(e) => handleChange('remaining_slots', parseInt(e.target.value) || 0)}
                  className="bg-white text-slate-900"
                  min={0}
                />
                <p className="text-xs text-slate-500">현재 남은 자리 (예: 73)</p>
              </div>
            </div>
            {/* 계산된 값 표시 */}
            <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
              <p className="text-sm text-slate-600">
                <strong>미리보기:</strong> "선착순 {stats.total_slots.toLocaleString()}명 중{' '}
                {stats.purchased_count.toLocaleString()}명 구매, {stats.remaining_slots}자리 남음"
              </p>
            </div>
          </div>

          {/* 기타 통계 그룹 */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Clock className="size-4 text-purple-500" />
              기타 정보
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-700">평균 생성 시간</Label>
                <Input
                  type="text"
                  value={stats.average_generation_time}
                  onChange={(e) => handleChange('average_generation_time', e.target.value)}
                  className="bg-white text-slate-900"
                  placeholder="3분 42초"
                />
                <p className="text-xs text-slate-500">리포트 생성 소요 시간</p>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700 flex items-center gap-1">
                  <Award className="size-3" />
                  경력 연수
                </Label>
                <Input
                  type="number"
                  value={stats.experience_years}
                  onChange={(e) => handleChange('experience_years', parseInt(e.target.value) || 0)}
                  className="bg-white text-slate-900"
                  min={0}
                />
                <p className="text-xs text-slate-500">실전 경력 연수 (예: 15)</p>
              </div>
            </div>
          </div>

          {/* 저장 버튼 */}
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" />
                저장 중...
              </>
            ) : (
              <>
                <Save className="size-4 mr-2" />
                설정 저장
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
