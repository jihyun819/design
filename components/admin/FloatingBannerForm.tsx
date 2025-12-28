/**
 * FloatingBannerForm Component
 *
 * 하단 플로팅 배너 설정 폼
 * - 표시할 카테고리(상품) 선택
 * - 활성화/비활성화 토글
 * - 커스텀 배너 문구 입력
 * - 실제 배너와 유사한 시각적 미리보기 (밀리초 타이머 + 막대바)
 */

'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui-base/card'
import { Label } from '@/components/ui-base/label'
import { Switch } from '@/components/ui-base/switch'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui-base/select'
import { LayoutTemplate, Sparkles, ArrowRight, Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'
import { adminApi } from '@/lib/api-client'
import type { FloatingBannerSettings } from '@/types/database'

// 가격 정보 포함 카테고리 옵션 (미리보기용)
export interface CategoryOptionWithPrice {
  id: string
  name: string
  price: number
  discount_price: number | null
  timer_duration_minutes: number
}

interface FloatingBannerFormProps {
  initialSettings: FloatingBannerSettings
  categories: CategoryOptionWithPrice[]
}

// 가격 포맷팅 함수
function formatPrice(price: number): string {
  return new Intl.NumberFormat('ko-KR').format(price) + '원'
}

export function FloatingBannerForm({ initialSettings, categories }: FloatingBannerFormProps) {
  const [isEnabled, setIsEnabled] = useState(initialSettings.is_enabled)
  const [featuredCategoryId, setFeaturedCategoryId] = useState<string | null>(
    initialSettings.featured_category_id
  )
  const [bannerText, setBannerText] = useState<string>(initialSettings.banner_text || '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 미리보기용 타이머 상태
  const [previewCentiseconds, setPreviewCentiseconds] = useState(0)
  const [previewProgress, setPreviewProgress] = useState(75) // 데모용 75%로 시작
  const animationRef = useRef<number | null>(null)

  // 선택된 카테고리 정보 (미리보기용)
  const selectedCategory = useMemo(() => {
    if (!featuredCategoryId) return null
    return categories.find((c) => c.id === featuredCategoryId) || null
  }, [featuredCategoryId, categories])

  // 할인율 계산
  const discountRate = useMemo(() => {
    if (!selectedCategory || !selectedCategory.discount_price) return 0
    return Math.round((1 - selectedCategory.discount_price / selectedCategory.price) * 100)
  }, [selectedCategory])

  // 미리보기용 밀리초 애니메이션
  useEffect(() => {
    if (!selectedCategory || !isEnabled) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      return
    }

    let lastTime = performance.now()

    const animate = (currentTime: number) => {
      const delta = currentTime - lastTime
      if (delta >= 10) {
        // 10ms마다 업데이트
        setPreviewCentiseconds((prev) => (prev + 1) % 100)
        lastTime = currentTime
      }
      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [selectedCategory, isEnabled])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      setIsSubmitting(true)

      const response = await adminApi.put('/api/admin/settings/floating-banner', {
        is_enabled: isEnabled,
        featured_category_id: featuredCategoryId,
        banner_text: bannerText.trim() || null,
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to save settings')
      }

      toast.success('플로팅 배너 설정이 저장되었습니다.')
    } catch (error) {
      console.error('Save error:', error)
      toast.error(error instanceof Error ? error.message : '저장 중 오류가 발생했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 미리보기에 표시할 텍스트
  const previewDisplayText = bannerText.trim() || selectedCategory?.name || '배너 문구'

  return (
    <Card className="border-slate-200 bg-white">
      <CardHeader>
        <div className="flex items-center gap-2">
          <LayoutTemplate className="size-5 text-violet-600" />
          <CardTitle className="text-slate-800">하단 플로팅 배너</CardTitle>
        </div>
        <CardDescription className="text-slate-500">
          랜딩 페이지 하단에 표시될 플로팅 배너를 설정합니다.
          밀리초 타이머와 줄어드는 막대 바로 긴급감을 연출합니다.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 활성화 토글 */}
          <div className="flex items-center justify-between rounded-lg border border-slate-200 p-4 bg-slate-50">
            <div className="space-y-0.5">
              <Label className="text-slate-700 font-medium">배너 활성화</Label>
              <p className="text-sm text-slate-500">
                비활성화 시 플로팅 배너가 표시되지 않습니다
              </p>
            </div>
            <Switch checked={isEnabled} onCheckedChange={setIsEnabled} />
          </div>

          {/* 카테고리 선택 */}
          <div className="space-y-2">
            <Label className="text-slate-700 font-medium">표시할 상품</Label>
            <Select
              value={featuredCategoryId || 'none'}
              onValueChange={(value) => setFeaturedCategoryId(value === 'none' ? null : value)}
            >
              <SelectTrigger className="bg-white text-slate-900">
                <SelectValue>
                  {(value) => {
                    if (!value || value === 'none') return '선택 안함'
                    const category = categories.find((c) => c.id === value)
                    return category?.name || '선택 안함'
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">선택 안함</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-slate-500">
              선택한 상품의 가격과 할인가가 배너에 표시됩니다
            </p>
          </div>

          {/* 배너 문구 입력 */}
          <div className="space-y-2">
            <Label className="text-slate-700 font-medium">배너 문구</Label>
            <Input
              type="text"
              value={bannerText}
              onChange={(e) => setBannerText(e.target.value)}
              placeholder="연말 최대 혜택 마감까지"
              className="bg-white text-slate-900"
              maxLength={30}
            />
            <p className="text-xs text-slate-500">
              비워두면 상품명이 표시됩니다. 예: "연말 최대 혜택 마감까지", "오늘만 특별 할인" (최대 30자)
            </p>
          </div>

          {/* 시각적 배너 미리보기 - 실제 FloatingBanner와 동일한 디자인 */}
          {selectedCategory && isEnabled && (
            <div className="space-y-3">
              <Label className="text-slate-700 font-medium flex items-center gap-2">
                <Sparkles className="size-4 text-violet-500" />
                배너 미리보기
              </Label>
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 bg-slate-900">
                {/* 실제 FloatingBanner와 동일한 UI */}
                <div className="relative overflow-hidden shadow-2xl shadow-[#C5A572]/30">
                  {/* 슬라이딩 배경 그라데이션 */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(to left,
                        #C5A572 0%,
                        #8B7355 ${previewProgress}%,
                        #1a1a2e ${previewProgress}%,
                        #1a1a2e 100%)`,
                    }}
                  />

                  {/* 상단 테두리 효과 */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#C5A572] to-transparent" />

                  {/* 콘텐츠 */}
                  <div className="relative z-10 px-4 py-2.5">
                    <div className="flex items-center justify-between gap-3">
                      {/* 왼쪽: 타이머 + 메시지 */}
                      <div className="flex flex-col gap-1">
                        {/* 타이머 */}
                        <div className="font-mono text-2xl font-black tracking-tighter text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">
                          <span className="text-red-500">07</span>
                          <span className="text-red-400/70">:</span>
                          <span className="text-red-500">28</span>
                          <span className="text-red-400/70">:</span>
                          <span className="text-red-500">31</span>
                          <span className="text-orange-400/70">:</span>
                          <span className="text-xl text-orange-400">
                            {previewCentiseconds.toString().padStart(2, '0')}
                          </span>
                        </div>

                        {/* 메시지 문구 */}
                        <span className="text-xs font-medium text-white/80">
                          {previewDisplayText}
                        </span>
                      </div>

                      {/* 오른쪽: 말풍선 + CTA 버튼 */}
                      <div className="flex flex-col items-end gap-1">
                        {/* 잔여 수량 말풍선 */}
                        <div className="relative">
                          <div className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500 text-white">
                            🔥 73자리 남음
                          </div>
                          <div className="absolute -bottom-1 right-4 size-0 border-l-[4px] border-r-[4px] border-t-[4px] border-transparent border-t-red-500" />
                        </div>

                        {/* CTA 버튼 */}
                        <button className="bg-gradient-to-r from-[#C5A572] via-[#D4B896] to-[#C5A572] text-[#1A1A2E] font-black text-sm px-4 py-2 rounded-lg flex items-center gap-1 shadow-xl">
                          🔮 지금 확인
                          <ArrowRight className="size-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-500 text-center mt-2">
                  * 실제 랜딩 페이지 하단에 고정되어 표시됩니다
                </p>
              </div>
            </div>
          )}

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
