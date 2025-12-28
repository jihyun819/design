/**
 * Editor Form Panel Component
 *
 * 편집 폼 패널 (Split View 좌측)
 * - Accordion 기반 섹션별 폼
 * - 첫 번째 섹션(Hero)만 기본 펼침
 * - 섹션 추가 시 SECTIONS 배열만 수정 (OCP 준수)
 */

'use client'

import { useState } from 'react'
import { ScrollArea } from '@/components/ui-base/scroll-area'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui-base/accordion'
import { EDITABLE_SECTIONS } from '@/types/admin/landing-editor'
import { HeroSectionForm } from './sections/HeroSectionForm'
import { FAQSectionForm } from './sections/FAQSectionForm'
import { FeaturesSectionForm } from './sections/FeaturesSectionForm'
import { PricingSectionForm } from './sections/PricingSectionForm'
import { SamplePreviewForm } from './sections/SamplePreviewForm'

/**
 * 섹션 ID → 컴포넌트 매핑
 * (새 섹션 추가 시 여기만 수정)
 */
const SECTION_COMPONENTS = {
  hero: HeroSectionForm,
  features: FeaturesSectionForm,
  pricing: PricingSectionForm,
  sample: SamplePreviewForm,
  faq: FAQSectionForm,
} as const

export function EditorFormPanel() {
  const [activeSection, setActiveSection] = useState<string>('hero')

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-4">
        {/* 안내 메시지 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-medium text-blue-900 mb-1 text-sm">
            📝 랜딩 페이지 콘텐츠 편집
          </h3>
          <p className="text-xs text-blue-700">
            각 섹션을 클릭하여 콘텐츠를 입력하세요. 우측에서 실시간으로 결과를 확인할 수
            있습니다.
          </p>
        </div>

        {/* 섹션 Accordion */}
        <Accordion
          value={activeSection ? [activeSection] : []}
          onValueChange={(values) => setActiveSection(values[0] as string || '')}
          className="space-y-3"
        >
          {EDITABLE_SECTIONS.map(({ id, title, icon, description }, index) => {
            const Component = SECTION_COMPONENTS[id as keyof typeof SECTION_COMPONENTS]

            return (
              <AccordionItem
                key={id}
                value={id}
                className="border rounded-lg bg-white shadow-sm"
              >
                <AccordionTrigger className="px-4 hover:no-underline">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-medium">
                      {index + 1}
                    </span>
                    <div className="text-left">
                      <p className="font-medium flex items-center gap-2">
                        <span>{icon}</span>
                        {title}
                      </p>
                      <p className="text-xs text-muted-foreground">{description}</p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4 pt-2">
                  <Component />
                </AccordionContent>
              </AccordionItem>
            )
          })}
        </Accordion>
      </div>
    </ScrollArea>
  )
}
