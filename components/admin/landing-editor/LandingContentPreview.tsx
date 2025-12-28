/**
 * Landing Content Preview Component
 *
 * 미리보기 패널 (Split View 우측)
 * - 모바일 프레임 (375px)
 * - 실시간 데이터 반영
 * - 빈 상태 UI
 */

'use client'

import { ScrollArea } from '@/components/ui-base/scroll-area'
import { LandingContentFormData } from '@/types/admin/landing-editor'
import { HeroPreview } from './preview/HeroPreview'
import { FeaturesPreview } from './preview/FeaturesPreview'
import { PricingPreview } from './preview/PricingPreview'
import { SamplePreview } from './preview/SamplePreview'
import { FAQPreview } from './preview/FAQPreview'

interface LandingContentPreviewProps {
  data: LandingContentFormData
}

export function LandingContentPreview({ data }: LandingContentPreviewProps) {
  // 빈 콘텐츠 체크
  const hasContent =
    data.hero.title ||
    data.hero.subtitle ||
    data.hero.description ||
    data.hero.images.length > 0 ||
    data.features.length > 0 ||
    data.pricing_description ||
    data.sample_preview.title ||
    data.sample_preview.sections.length > 0 ||
    data.faq.length > 0

  return (
    <div className="h-full flex flex-col bg-slate-100 dark:bg-slate-900 p-4">
      {/* 미리보기 헤더 */}
      <div className="text-center text-sm text-muted-foreground mb-4">
        모바일 미리보기 (375px)
      </div>

      {/* 모바일 프레임 */}
      <div className="flex-1 flex justify-center overflow-hidden">
        <div className="w-[375px] h-full bg-[#0F0F1A] rounded-3xl border-4 border-slate-700 overflow-hidden shadow-2xl">
          <ScrollArea className="h-full">
            {hasContent ? (
              <div className="min-h-full">
                {/* Hero */}
                {(data.hero.title || data.hero.subtitle || data.hero.images.length > 0) && (
                  <HeroPreview data={data.hero} />
                )}

                {/* Features */}
                {data.features.length > 0 && <FeaturesPreview features={data.features} />}

                {/* Pricing */}
                {data.pricing_description && (
                  <PricingPreview description={data.pricing_description} />
                )}

                {/* Sample */}
                {(data.sample_preview.title || data.sample_preview.sections.length > 0) && (
                  <SamplePreview data={data.sample_preview} />
                )}

                {/* FAQ */}
                {data.faq.length > 0 && <FAQPreview faq={data.faq} />}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 p-8 text-center">
                <div>
                  <p className="text-lg mb-2">콘텐츠를 입력해주세요</p>
                  <p className="text-sm">
                    좌측 폼에서 섹션별로 내용을 입력하면 여기에 미리보기가 표시됩니다.
                  </p>
                </div>
              </div>
            )}
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}
