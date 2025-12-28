/**
 * 랜딩 페이지 섹션 Zod 유효성 검증 스키마
 * @see types/landing-sections.ts - TypeScript 타입 정의
 */

import { z } from 'zod'
import type { SectionType } from '@/types/landing-sections'

// =============================================================================
// Hero Section Schema
// =============================================================================

const heroImageSchema = z.object({
  url: z.string().min(1, 'URL is required'),
  alt: z.string().min(1, 'Alt text is required'),
  order: z.number().int().nonnegative(),
})

export const heroContentSchema = z.object({
  headline: z.string().min(1, 'Headline is required'),
  subheadline: z.string().min(1, 'Subheadline is required'),
  cta_text: z.string().min(1, 'CTA text is required'),
  images: z.array(heroImageSchema),
})

export type HeroContentSchema = z.infer<typeof heroContentSchema>

// =============================================================================
// Content Section Schema (Empathy, Problem1, Problem2, ReportPreview)
// =============================================================================

const quoteSchema = z.object({
  text: z.string().min(1, 'Quote text is required'),
  emphasis: z.boolean().optional(),
})

const pointSchema = z.object({
  title: z.string().min(1, 'Point title is required'),
  description: z.string().min(1, 'Point description is required'),
  isWrong: z.boolean().optional(),
})

const themeExampleSchema = z.object({
  palace: z.string().min(1, 'Palace is required'),
  palaceKorean: z.string().min(1, 'Palace Korean name is required'),
  theme: z.string().min(1, 'Theme is required'),
})

export const contentSectionSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  quotes: z.array(quoteSchema).optional(),
  points: z.array(pointSchema).optional(),
  theme_examples: z.array(themeExampleSchema).optional(),
})

export type ContentSectionSchema = z.infer<typeof contentSectionSchema>

// =============================================================================
// Differentiators Section Schema
// =============================================================================

const differentiatorItemSchema = z.object({
  id: z.string().min(1, 'ID is required'),
  number: z.number().int().positive(),
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().min(1, 'Subtitle is required'),
  description: z.string().min(1, 'Description is required'),
  points: z.array(z.string()),
})

export const differentiatorsContentSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().min(1, 'Subtitle is required'),
  items: z.array(differentiatorItemSchema).min(1, 'At least one item is required'),
})

export type DifferentiatorsContentSchema = z.infer<typeof differentiatorsContentSchema>

// =============================================================================
// Steps Section Schema (Report Structure)
// =============================================================================

const stepSchema = z.object({
  number: z.number().int().positive(),
  icon: z.string().min(1, 'Icon is required'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  highlight: z.string().optional(),
})

export const stepsContentSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().min(1, 'Subtitle is required'),
  steps: z.array(stepSchema).min(1, 'At least one step is required'),
})

export type StepsContentSchema = z.infer<typeof stepsContentSchema>

// =============================================================================
// Team Section Schema
// =============================================================================

const teamMemberSchema = z.object({
  role: z.string().min(1, 'Role is required'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
})

export const teamContentSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().min(1, 'Subtitle is required'),
  team_members: z.array(teamMemberSchema).min(1, 'At least one team member is required'),
})

export type TeamContentSchema = z.infer<typeof teamContentSchema>

// =============================================================================
// Testimonials Section Schema
// =============================================================================

const testimonialItemSchema = z.object({
  id: z.string().min(1, 'ID is required'),
  highlight: z.string().min(1, 'Highlight is required'),
  quote: z.string().min(1, 'Quote is required'),
  author: z.string().min(1, 'Author is required'),
})

export const testimonialsContentSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().min(1, 'Subtitle is required'),
  items: z.array(testimonialItemSchema).min(1, 'At least one testimonial is required'),
})

export type TestimonialsContentSchema = z.infer<typeof testimonialsContentSchema>

// =============================================================================
// FAQ Section Schema
// =============================================================================

const faqItemSchema = z.object({
  id: z.string().min(1, 'ID is required'),
  question: z.string().min(1, 'Question is required'),
  answer: z.string().min(1, 'Answer is required'),
  order: z.number().int().nonnegative(),
})

export const faqContentSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().min(1, 'Subtitle is required'),
  items: z.array(faqItemSchema).min(1, 'At least one FAQ item is required'),
})

export type FAQContentSchema = z.infer<typeof faqContentSchema>

// =============================================================================
// Schema Registry & Helper Functions
// =============================================================================

/**
 * SectionType에 따른 Zod 스키마 맵핑
 */
const sectionSchemaMap = {
  hero: heroContentSchema,
  content: contentSectionSchema,
  differentiators: differentiatorsContentSchema,
  steps: stepsContentSchema,
  team: teamContentSchema,
  testimonials: testimonialsContentSchema,
  faq: faqContentSchema,
} as const

/**
 * 섹션 타입에 따른 Zod 스키마 반환
 * @param sectionType - 섹션 타입
 * @returns 해당 타입의 Zod 스키마 또는 null
 */
export function getSectionContentSchema(
  sectionType: SectionType
): z.ZodSchema | null {
  return sectionSchemaMap[sectionType] ?? null
}

/**
 * 유효성 검증 결과 타입
 */
export type ValidationResult<T = unknown> =
  | { success: true; data: T; error?: undefined }
  | { success: false; data?: undefined; error: string }

/**
 * 섹션 콘텐츠 유효성 검증
 * @param sectionType - 섹션 타입
 * @param content - 검증할 콘텐츠
 * @returns 검증 결과 (success, data 또는 error 포함)
 */
export function validateSectionContent<T extends SectionType>(
  sectionType: T,
  content: unknown
): ValidationResult {
  const schema = getSectionContentSchema(sectionType)

  if (!schema) {
    return {
      success: false,
      error: `Unknown section type: ${sectionType}`,
    }
  }

  const result = schema.safeParse(content)

  if (result.success) {
    return {
      success: true,
      data: result.data,
    }
  }

  // Zod 에러 메시지 포맷팅 (Zod v4는 issues 사용)
  const errorMessages = result.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ')

  return {
    success: false,
    error: errorMessages,
  }
}

// =============================================================================
// Type Guards for Content Types
// =============================================================================

/**
 * HeroContent 타입 가드
 */
export function isHeroContent(content: unknown): content is HeroContentSchema {
  return heroContentSchema.safeParse(content).success
}

/**
 * ContentSection 타입 가드
 */
export function isContentSection(content: unknown): content is ContentSectionSchema {
  return contentSectionSchema.safeParse(content).success
}

/**
 * DifferentiatorsContent 타입 가드
 */
export function isDifferentiatorsContent(
  content: unknown
): content is DifferentiatorsContentSchema {
  return differentiatorsContentSchema.safeParse(content).success
}

/**
 * StepsContent 타입 가드
 */
export function isStepsContent(content: unknown): content is StepsContentSchema {
  return stepsContentSchema.safeParse(content).success
}

/**
 * TeamContent 타입 가드
 */
export function isTeamContent(content: unknown): content is TeamContentSchema {
  return teamContentSchema.safeParse(content).success
}

/**
 * TestimonialsContent 타입 가드
 */
export function isTestimonialsContent(
  content: unknown
): content is TestimonialsContentSchema {
  return testimonialsContentSchema.safeParse(content).success
}

/**
 * FAQContent 타입 가드
 */
export function isFAQContent(content: unknown): content is FAQContentSchema {
  return faqContentSchema.safeParse(content).success
}
