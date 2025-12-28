/**
 * Landing Page Editor Types
 *
 * Split View 랜딩 페이지 편집기 전용 타입 정의
 * - 폼 데이터: react-hook-form용 (빈 문자열/배열 기본값)
 * - DB 데이터: Supabase 저장용 (undefined로 최적화)
 */

import { LandingContent } from './products'

/**
 * 폼 데이터 타입 (react-hook-form용)
 *
 * undefined 대신 빈 문자열/배열을 기본값으로 사용하여
 * controlled component 경고 방지
 */
export interface LandingContentFormData {
  hero: {
    title: string
    subtitle: string
    description: string
    images: string[] // URL 배열
  }
  features: string[]
  pricing_description: string
  sample_preview: {
    title: string
    sections: string[]
  }
  faq: Array<{
    question: string
    answer: string
  }>
}

/**
 * DB 데이터 → 폼 데이터 변환
 *
 * @param data - Supabase에서 조회한 landing_content (nullable)
 * @returns 폼에서 사용 가능한 데이터 (빈 값은 빈 문자열/배열)
 *
 * @example
 * const formData = toFormData(category.landing_content)
 * const form = useForm({ defaultValues: formData })
 */
export function toFormData(
  data: LandingContent | null | undefined
): LandingContentFormData {
  return {
    hero: {
      title: data?.hero?.title || '',
      subtitle: data?.hero?.subtitle || '',
      description: data?.hero?.description || '',
      images: data?.hero?.images || [],
    },
    features: data?.features || [],
    pricing_description: data?.pricing_description || '',
    sample_preview: {
      title: data?.sample_preview?.title || '',
      sections: data?.sample_preview?.sections || [],
    },
    faq: data?.faq || [],
  }
}

/**
 * 폼 데이터 → DB 저장용 데이터 변환
 *
 * 빈 값은 undefined로 변환하여 DB 저장 크기 최적화
 * (JSONB에서 undefined는 해당 키를 제거함)
 *
 * @param formData - react-hook-form에서 가져온 데이터
 * @returns Supabase 저장용 데이터 (빈 값은 undefined)
 *
 * @example
 * const dbData = toDbData(form.getValues())
 * await supabase.update({ landing_content: dbData })
 */
export function toDbData(formData: LandingContentFormData): LandingContent {
  return {
    hero:
      formData.hero.title ||
      formData.hero.subtitle ||
      formData.hero.description ||
      formData.hero.images.length > 0
        ? {
            title: formData.hero.title || undefined,
            subtitle: formData.hero.subtitle || undefined,
            description: formData.hero.description || undefined,
            images: formData.hero.images.length > 0 ? formData.hero.images : undefined,
          }
        : undefined,
    features: formData.features.length > 0 ? formData.features : undefined,
    pricing_description: formData.pricing_description || undefined,
    sample_preview:
      formData.sample_preview.title || formData.sample_preview.sections.length > 0
        ? {
            title: formData.sample_preview.title || undefined,
            sections:
              formData.sample_preview.sections.length > 0
                ? formData.sample_preview.sections
                : undefined,
          }
        : undefined,
    faq: formData.faq.length > 0 ? formData.faq : undefined,
  }
}

/**
 * 섹션 정의 타입
 */
export interface SectionDefinition {
  id: string
  title: string
  icon: string
  description: string
}

/**
 * 편집 가능한 섹션 목록
 */
export const EDITABLE_SECTIONS: readonly SectionDefinition[] = [
  {
    id: 'hero',
    title: 'Hero 섹션',
    icon: '🎯',
    description: '메인 제목, 부제, 배경 이미지',
  },
  {
    id: 'features',
    title: '특징 목록',
    icon: '✨',
    description: '서비스 주요 특징 (최대 6개)',
  },
  {
    id: 'pricing',
    title: '가격 설명',
    icon: '💰',
    description: '가격 정책 및 안내 문구',
  },
  {
    id: 'sample',
    title: '샘플 미리보기',
    icon: '📋',
    description: '보고서 샘플 섹션 안내',
  },
  {
    id: 'faq',
    title: 'FAQ',
    icon: '❓',
    description: '자주 묻는 질문 (최대 10개)',
  },
] as const

/**
 * 섹션 ID 타입
 */
export type SectionId = (typeof EDITABLE_SECTIONS)[number]['id']