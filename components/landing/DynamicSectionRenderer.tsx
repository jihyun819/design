/**
 * 동적 섹션 렌더러 컴포넌트
 *
 * DB의 display_order와 is_active 상태에 따라 섹션을 동적으로 렌더링합니다.
 * 고정 위치 섹션(SocialProofBar, ProcessTimeline 등)도 적절한 위치에 삽입합니다.
 */

import { memo } from 'react'
import type { LandingSectionRow } from '@/types/landing-sections'
import type { ProductPricing } from '@/types/landing'
import type { LandingStatsSettings } from '@/types/database'
import type {
  HeroContent,
  ContentSection,
  DifferentiatorsContent,
  StepsContent,
  TeamContent,
  TestimonialsContent,
  FAQContent,
} from '@/types/landing-sections'

// 섹션 컴포넌트 imports
import { HeroSection } from '@/components/landing/HeroSection'
import { EmpathySection } from '@/components/landing/EmpathySection'
import { ProblemSection } from '@/components/landing/ProblemSection'
import { YongshinLimitSection } from '@/components/landing/YongshinLimitSection'
import { DifferentiatorSection } from '@/components/landing/DifferentiatorSection'
import { ReportPreviewSection } from '@/components/landing/ReportPreviewSection'
import { ReportStructureSection } from '@/components/landing/ReportStructureSection'
import { TeamStorySection } from '@/components/landing/TeamStorySection'
import { TestimonialsSection } from '@/components/landing/TestimonialsSection'
import { PricingSection } from '@/components/landing/PricingSection'
import { FAQSection } from '@/components/landing/FAQSection'

// 고정 위치 섹션 imports
import { SocialProofBar } from '@/components/landing/common/SocialProofBar'
import { StatGrid } from '@/components/landing/common/StatBlock'
import { ProcessTimeline } from '@/components/landing/common/ProcessTimeline'

import {
  SECTION_REGISTRY,
  getFixedSectionsAfter,
  type DynamicSectionKey,
  type FixedSectionKey,
} from '@/lib/landing-sections/section-components'

// =============================================================================
// Types
// =============================================================================

interface DynamicSectionRendererProps {
  /** DB에서 가져온 활성화된 섹션 목록 (display_order 정렬됨) */
  sections: LandingSectionRow[]
  /** 가격 정보 (pricing 필요 섹션용) */
  pricing: ProductPricing
  /** section_key로 매핑된 섹션 데이터 */
  sectionsMap: Record<string, LandingSectionRow>
  /** 랜딩 통계 설정 (admin_settings에서 관리) */
  landingStats: LandingStatsSettings
}

interface RenderSectionProps {
  sectionKey: DynamicSectionKey
  content?: Record<string, unknown>
  pricing: ProductPricing
  /** problem1과 problem2를 합쳐서 ProblemSection에 전달하기 위한 content2 */
  content2?: Record<string, unknown>
  /** 랜딩 통계 설정 (admin_settings에서 관리) */
  landingStats: LandingStatsSettings
}

// =============================================================================
// Fixed Section Renderers
// =============================================================================

/**
 * 고정 섹션 렌더러
 */
function renderFixedSection(key: FixedSectionKey, landingStats: LandingStatsSettings): React.ReactNode {
  const entry = SECTION_REGISTRY[key]
  if (!entry || !entry.defaultProps) return null

  switch (key) {
    case 'social_proof_bar':
      // landingStats에서 값을 가져옴 (admin_settings 관리)
      return (
        <SocialProofBar
          key={key}
          totalCount={landingStats.total_users}
          satisfactionRate={landingStats.satisfaction_rate}
          averageRating={landingStats.average_rating}
        />
      )

    case 'process_timeline':
      return (
        <section key={key} className="py-8 px-4 bg-zinc-950/50">
          <ProcessTimeline
            title={entry.defaultProps.title as string}
            totalDuration={entry.defaultProps.totalDuration as string}
            steps={entry.defaultProps.steps as Array<{
              title: string
              description: string
              duration: string
              completed: boolean
            }>}
          />
        </section>
      )

    case 'stat_grid':
      // landingStats에서 동적 값 사용
      return (
        <section key={key} className="py-8 px-4">
          <h3 className="text-lg font-semibold text-white mb-4 text-center">
            <span className="text-rose">럭키베리</span>가 선택받는 이유
          </h3>
          <StatGrid
            columns={entry.defaultProps.columns as 2 | 3 | 4}
            stats={[
              { value: landingStats.total_users, suffix: '명+', label: '누적 사용자' },
              { value: landingStats.average_rating, suffix: '점', decimals: 1, label: '평균 만족도' },
              { value: landingStats.satisfaction_rate, suffix: '%', label: '재구매 의향' },
              { value: landingStats.experience_years, suffix: '년+', label: '역학 연구 경력' },
            ]}
          />
        </section>
      )

    default:
      return null
  }
}

// =============================================================================
// Dynamic Section Renderer
// =============================================================================

/**
 * 동적 섹션 렌더러 (개별 섹션)
 */
function RenderSection({ sectionKey, content, pricing, content2, landingStats }: RenderSectionProps): React.ReactNode {
  switch (sectionKey) {
    case 'hero':
      return (
        <HeroSection
          key={sectionKey}
          pricing={pricing}
          content={content as HeroContent | undefined}
          landingStats={landingStats}
        />
      )

    case 'empathy':
      return (
        <EmpathySection
          key={sectionKey}
          content={content as ContentSection | undefined}
        />
      )

    case 'problem1':
      // ProblemSection은 problem1과 problem2를 합쳐서 렌더링
      return (
        <ProblemSection
          key={sectionKey}
          content={content as ContentSection | undefined}
          content2={content2 as ContentSection | undefined}
        />
      )

    case 'problem2':
      // problem2는 problem1에서 합쳐서 렌더링하므로 별도 렌더링 안함
      return null

    case 'yongshin_limit':
      return <YongshinLimitSection key={sectionKey} />

    case 'differentiators':
      return (
        <DifferentiatorSection
          key={sectionKey}
          content={content as DifferentiatorsContent | undefined}
        />
      )

    case 'report_preview':
      return (
        <ReportPreviewSection
          key={sectionKey}
          content={content as ContentSection | undefined}
        />
      )

    case 'report_structure':
      return (
        <ReportStructureSection
          key={sectionKey}
          content={content as StepsContent | undefined}
        />
      )

    case 'team_story':
      return (
        <TeamStorySection
          key={sectionKey}
          pricing={pricing}
          content={content as TeamContent | undefined}
        />
      )

    case 'testimonials':
      return (
        <TestimonialsSection
          key={sectionKey}
          content={content as TestimonialsContent | undefined}
          landingStats={landingStats}
        />
      )

    case 'pricing':
      return <PricingSection key={sectionKey} pricing={pricing} landingStats={landingStats} />

    case 'faq':
      return (
        <FAQSection
          key={sectionKey}
          content={content as FAQContent | undefined}
        />
      )

    default:
      console.warn(`Unknown section key: ${sectionKey}`)
      return null
  }
}

// =============================================================================
// Main Component
// =============================================================================

/**
 * 동적 섹션 렌더러 - 메인 컴포넌트
 *
 * DB의 display_order 순서대로 섹션을 렌더링하고,
 * 고정 위치 섹션을 적절한 위치에 삽입합니다.
 */
export const DynamicSectionRenderer = memo(function DynamicSectionRenderer({
  sections,
  pricing,
  sectionsMap,
  landingStats,
}: DynamicSectionRendererProps) {
  const renderedElements: React.ReactNode[] = []

  // display_order로 정렬된 섹션들을 순회
  for (const section of sections) {
    const sectionKey = section.section_key as DynamicSectionKey

    // 레지스트리에 없는 섹션은 스킵
    if (!(sectionKey in SECTION_REGISTRY)) {
      console.warn(`Section key not in registry: ${sectionKey}`)
      continue
    }

    // problem2는 problem1에서 합쳐서 렌더링하므로 스킵
    if (sectionKey === 'problem2') {
      continue
    }

    // 동적 섹션 렌더링
    const content = section.content

    // problem1의 경우 problem2 content도 함께 전달
    const content2 =
      sectionKey === 'problem1' ? sectionsMap['problem2']?.content : undefined

    const sectionElement = (
      <RenderSection
        key={sectionKey}
        sectionKey={sectionKey}
        content={content}
        pricing={pricing}
        content2={content2}
        landingStats={landingStats}
      />
    )

    if (sectionElement) {
      renderedElements.push(sectionElement)
    }

    // 이 동적 섹션 다음에 렌더링해야 할 고정 섹션들 확인
    const fixedSectionsAfter = getFixedSectionsAfter(sectionKey)
    for (const fixedKey of fixedSectionsAfter) {
      const fixedElement = renderFixedSection(fixedKey, landingStats)
      if (fixedElement) {
        renderedElements.push(fixedElement)
      }
    }
  }

  return <>{renderedElements}</>
})

DynamicSectionRenderer.displayName = 'DynamicSectionRenderer'

export default DynamicSectionRenderer
