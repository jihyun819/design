/**
 * SectionFormFactory Component
 *
 * Factory Pattern으로 section_type에 따라 적절한 폼 컴포넌트를 동적 렌더링
 *
 * SOLID 원칙:
 * - S: 폼 컴포넌트 선택 및 렌더링만 담당
 * - O: 새로운 섹션 타입 추가 시 FORM_COMPONENTS에 등록만 하면 됨
 * - L: 모든 폼 컴포넌트는 동일한 인터페이스 준수
 * - D: React.ComponentType 추상화 활용
 */

'use client'

import type { SectionType } from '@/types/landing-sections'
import { AlertCircle } from 'lucide-react'

// Form Components (Lazy import for code splitting)
import { HeroForm } from './forms/HeroForm'
import { ContentForm } from './forms/ContentForm'
import { DifferentiatorsForm } from './forms/DifferentiatorsForm'
import { StepsForm } from './forms/StepsForm'
import { TeamForm } from './forms/TeamForm'
import { TestimonialsForm } from './forms/TestimonialsForm'
import { FAQForm } from './forms/FAQForm'

/**
 * 섹션 타입 → 폼 컴포넌트 매핑
 *
 * section_key → section_type 매핑 (참고용):
 * - hero → hero
 * - empathy, problem1, problem2, report_preview → content
 * - differentiators → differentiators
 * - report_structure → steps
 * - team_story → team
 * - testimonials → testimonials
 * - faq → faq
 */
const FORM_COMPONENTS: Record<SectionType, React.ComponentType> = {
  hero: HeroForm,
  content: ContentForm,
  differentiators: DifferentiatorsForm,
  steps: StepsForm,
  team: TeamForm,
  testimonials: TestimonialsForm,
  faq: FAQForm,
}

interface SectionFormFactoryProps {
  sectionType: SectionType
  sectionKey: string
}

/**
 * 지원하지 않는 섹션 타입 메시지
 */
function UnsupportedSectionMessage({ sectionType }: { sectionType: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <AlertCircle className="size-12 text-yellow-500 mb-4" />
      <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
        지원하지 않는 섹션 타입
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
        <code className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-yellow-600">
          {sectionType}
        </code>
        {' '}타입에 대한 편집 폼이 아직 구현되지 않았습니다.
      </p>
      <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
        개발자에게 문의하거나 직접 DB를 수정해주세요.
      </p>
    </div>
  )
}

/**
 * Section Form Factory
 *
 * section_type에 따라 적절한 폼 컴포넌트를 렌더링합니다.
 * FormProvider로 감싸진 상태에서 사용되어야 합니다.
 *
 * @example
 * ```tsx
 * <FormProvider {...methods}>
 *   <SectionFormFactory sectionType="hero" sectionKey="hero" />
 * </FormProvider>
 * ```
 */
export function SectionFormFactory({ sectionType, sectionKey }: SectionFormFactoryProps) {
  const FormComponent = FORM_COMPONENTS[sectionType]

  if (!FormComponent) {
    return <UnsupportedSectionMessage sectionType={sectionType} />
  }

  return <FormComponent />
}

/**
 * 섹션 타입 존재 여부 확인 헬퍼
 */
export function isSupportedSectionType(sectionType: string): sectionType is SectionType {
  return sectionType in FORM_COMPONENTS
}

/**
 * 지원되는 섹션 타입 목록
 */
export const SUPPORTED_SECTION_TYPES = Object.keys(FORM_COMPONENTS) as SectionType[]
