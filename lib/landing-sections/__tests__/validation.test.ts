/**
 * landing-sections validation 스키마 테스트
 * TDD: RED Phase - 먼저 테스트를 작성합니다
 */

import {
  heroContentSchema,
  contentSectionSchema,
  differentiatorsContentSchema,
  stepsContentSchema,
  teamContentSchema,
  testimonialsContentSchema,
  faqContentSchema,
  getSectionContentSchema,
  validateSectionContent,
} from '../validation'

describe('Landing Sections Validation Schemas', () => {
  // ==========================================================================
  // heroContentSchema
  // ==========================================================================
  describe('heroContentSchema', () => {
    it('should validate valid hero content', () => {
      const validContent = {
        headline: '2026년 운세, 제대로 알고 싶다면',
        subheadline: '전통 사주명리학 기반 AI 분석',
        cta_text: '무료로 시작하기',
        images: [
          { url: '/images/hero1.png', alt: '히어로 이미지 1', order: 1 },
          { url: '/images/hero2.png', alt: '히어로 이미지 2', order: 2 },
        ],
      }

      const result = heroContentSchema.safeParse(validContent)
      expect(result.success).toBe(true)
    })

    it('should reject hero content without headline', () => {
      const invalidContent = {
        subheadline: '부제목',
        cta_text: 'CTA',
        images: [],
      }

      const result = heroContentSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })

    it('should reject hero content with invalid images', () => {
      const invalidContent = {
        headline: '제목',
        subheadline: '부제목',
        cta_text: 'CTA',
        images: [{ url: '/image.png' }], // missing alt and order
      }

      const result = heroContentSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })

    it('should allow empty images array', () => {
      const validContent = {
        headline: '제목',
        subheadline: '부제목',
        cta_text: 'CTA',
        images: [],
      }

      const result = heroContentSchema.safeParse(validContent)
      expect(result.success).toBe(true)
    })
  })

  // ==========================================================================
  // contentSectionSchema
  // ==========================================================================
  describe('contentSectionSchema', () => {
    it('should validate content section with only title', () => {
      const validContent = {
        title: '운세를 보는 진짜 이유',
      }

      const result = contentSectionSchema.safeParse(validContent)
      expect(result.success).toBe(true)
    })

    it('should validate content section with all optional fields', () => {
      const validContent = {
        title: '제목',
        subtitle: '부제목',
        quotes: [
          { text: '인용문 1', emphasis: true },
          { text: '인용문 2' },
        ],
        points: [
          { title: '포인트 1', description: '설명 1', isWrong: true },
          { title: '포인트 2', description: '설명 2' },
        ],
        theme_examples: [
          { palace: 'wealth', palaceKorean: '재백궁', theme: '재물 테마' },
        ],
      }

      const result = contentSectionSchema.safeParse(validContent)
      expect(result.success).toBe(true)
    })

    it('should reject content section without title', () => {
      const invalidContent = {
        subtitle: '부제목만 있는 경우',
      }

      const result = contentSectionSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })

    it('should reject invalid quotes format', () => {
      const invalidContent = {
        title: '제목',
        quotes: [{ emphasis: true }], // missing text
      }

      const result = contentSectionSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })
  })

  // ==========================================================================
  // differentiatorsContentSchema
  // ==========================================================================
  describe('differentiatorsContentSchema', () => {
    it('should validate valid differentiators content', () => {
      const validContent = {
        title: '럭키베리만의 차별점',
        subtitle: '6가지 핵심 차별점',
        items: [
          {
            id: 'diff-1',
            number: 1,
            title: '차별점 1',
            subtitle: '부제목 1',
            description: '설명 1',
            points: ['포인트 1', '포인트 2'],
          },
        ],
      }

      const result = differentiatorsContentSchema.safeParse(validContent)
      expect(result.success).toBe(true)
    })

    it('should reject differentiators without required fields', () => {
      const invalidContent = {
        title: '제목만',
      }

      const result = differentiatorsContentSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })

    it('should reject invalid items array', () => {
      const invalidContent = {
        title: '제목',
        subtitle: '부제목',
        items: [
          { id: 'diff-1', number: 1 }, // missing title, subtitle, description, points
        ],
      }

      const result = differentiatorsContentSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })
  })

  // ==========================================================================
  // stepsContentSchema
  // ==========================================================================
  describe('stepsContentSchema', () => {
    it('should validate valid steps content', () => {
      const validContent = {
        title: '리포트 구성',
        subtitle: '4단계 분석',
        steps: [
          {
            number: 1,
            icon: 'user',
            title: '1단계',
            description: '설명',
            highlight: '강조',
          },
          {
            number: 2,
            icon: 'chart',
            title: '2단계',
            description: '설명',
          },
        ],
      }

      const result = stepsContentSchema.safeParse(validContent)
      expect(result.success).toBe(true)
    })

    it('should reject steps without required fields', () => {
      const invalidContent = {
        title: '제목',
        // missing subtitle and steps
      }

      const result = stepsContentSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })

    it('should reject invalid step item', () => {
      const invalidContent = {
        title: '제목',
        subtitle: '부제목',
        steps: [
          { number: 1, title: '단계' }, // missing icon and description
        ],
      }

      const result = stepsContentSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })
  })

  // ==========================================================================
  // teamContentSchema
  // ==========================================================================
  describe('teamContentSchema', () => {
    it('should validate valid team content', () => {
      const validContent = {
        title: '팀 소개',
        subtitle: '우리가 만듭니다',
        team_members: [
          {
            role: 'developer',
            title: '개발자',
            description: '서비스를 만드는 사람',
          },
        ],
      }

      const result = teamContentSchema.safeParse(validContent)
      expect(result.success).toBe(true)
    })

    it('should reject team content without team_members', () => {
      const invalidContent = {
        title: '제목',
        subtitle: '부제목',
      }

      const result = teamContentSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })

    it('should reject invalid team member', () => {
      const invalidContent = {
        title: '제목',
        subtitle: '부제목',
        team_members: [
          { role: 'developer' }, // missing title and description
        ],
      }

      const result = teamContentSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })
  })

  // ==========================================================================
  // testimonialsContentSchema
  // ==========================================================================
  describe('testimonialsContentSchema', () => {
    it('should validate valid testimonials content', () => {
      const validContent = {
        title: '사용자 후기',
        subtitle: '실제 사용자들의 이야기',
        items: [
          {
            id: 'review-1',
            highlight: '정말 좋았어요',
            quote: '상세한 후기 내용',
            author: '김철수',
          },
        ],
      }

      const result = testimonialsContentSchema.safeParse(validContent)
      expect(result.success).toBe(true)
    })

    it('should reject testimonials without items', () => {
      const invalidContent = {
        title: '제목',
        subtitle: '부제목',
      }

      const result = testimonialsContentSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })

    it('should reject invalid testimonial item', () => {
      const invalidContent = {
        title: '제목',
        subtitle: '부제목',
        items: [
          { id: 'review-1', quote: '후기' }, // missing highlight and author
        ],
      }

      const result = testimonialsContentSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })
  })

  // ==========================================================================
  // faqContentSchema
  // ==========================================================================
  describe('faqContentSchema', () => {
    it('should validate valid faq content', () => {
      const validContent = {
        title: 'FAQ',
        subtitle: '자주 묻는 질문',
        items: [
          {
            id: 'faq-1',
            question: '질문입니다',
            answer: '답변입니다',
            order: 1,
          },
        ],
      }

      const result = faqContentSchema.safeParse(validContent)
      expect(result.success).toBe(true)
    })

    it('should reject faq without items', () => {
      const invalidContent = {
        title: '제목',
        subtitle: '부제목',
      }

      const result = faqContentSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })

    it('should reject invalid faq item', () => {
      const invalidContent = {
        title: '제목',
        subtitle: '부제목',
        items: [
          { id: 'faq-1', question: '질문' }, // missing answer and order
        ],
      }

      const result = faqContentSchema.safeParse(invalidContent)
      expect(result.success).toBe(false)
    })
  })

  // ==========================================================================
  // getSectionContentSchema
  // ==========================================================================
  describe('getSectionContentSchema', () => {
    it('should return heroContentSchema for hero type', () => {
      const schema = getSectionContentSchema('hero')
      expect(schema).toBe(heroContentSchema)
    })

    it('should return contentSectionSchema for content type', () => {
      const schema = getSectionContentSchema('content')
      expect(schema).toBe(contentSectionSchema)
    })

    it('should return differentiatorsContentSchema for differentiators type', () => {
      const schema = getSectionContentSchema('differentiators')
      expect(schema).toBe(differentiatorsContentSchema)
    })

    it('should return stepsContentSchema for steps type', () => {
      const schema = getSectionContentSchema('steps')
      expect(schema).toBe(stepsContentSchema)
    })

    it('should return teamContentSchema for team type', () => {
      const schema = getSectionContentSchema('team')
      expect(schema).toBe(teamContentSchema)
    })

    it('should return testimonialsContentSchema for testimonials type', () => {
      const schema = getSectionContentSchema('testimonials')
      expect(schema).toBe(testimonialsContentSchema)
    })

    it('should return faqContentSchema for faq type', () => {
      const schema = getSectionContentSchema('faq')
      expect(schema).toBe(faqContentSchema)
    })

    it('should return null for unknown type', () => {
      const schema = getSectionContentSchema('unknown' as any)
      expect(schema).toBeNull()
    })
  })

  // ==========================================================================
  // validateSectionContent (Zod-based)
  // ==========================================================================
  describe('validateSectionContent', () => {
    it('should return success for valid hero content', () => {
      const content = {
        headline: '제목',
        subheadline: '부제목',
        cta_text: 'CTA',
        images: [],
      }

      const result = validateSectionContent('hero', content)
      expect(result.success).toBe(true)
      expect(result.data).toEqual(content)
    })

    it('should return error for invalid hero content', () => {
      const content = {
        headline: '제목만',
      }

      const result = validateSectionContent('hero', content)
      expect(result.success).toBe(false)
      expect(result.error).toBeDefined()
    })

    it('should return error for unknown section type', () => {
      const content = { title: '테스트' }

      const result = validateSectionContent('unknown' as any, content)
      expect(result.success).toBe(false)
      expect(result.error).toContain('Unknown section type')
    })

    it('should validate content section correctly', () => {
      const validContent = {
        title: '제목',
        subtitle: '부제목',
      }

      const result = validateSectionContent('content', validContent)
      expect(result.success).toBe(true)
    })

    it('should validate faq section correctly', () => {
      const validContent = {
        title: 'FAQ',
        subtitle: '질문',
        items: [
          { id: 'faq-1', question: 'Q', answer: 'A', order: 1 },
        ],
      }

      const result = validateSectionContent('faq', validContent)
      expect(result.success).toBe(true)
    })
  })
})
