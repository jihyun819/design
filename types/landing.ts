/**
 * 2026 신년운세 랜딩 페이지 타입 정의
 * @see docs/architecture_2026_landing_redesign.md
 */

// =============================================================================
// Admin Settings Types (DB 연동)
// =============================================================================

export interface TimerSettings {
  duration_minutes: number
  end_time: string | null
  fallback_discount_percentage: number
  fallback_message: string
}

/**
 * 상품 기반 가격 정보 타입
 * product_categories 테이블에서 추출한 가격 정보
 */
export interface ProductPricing {
  productId: string
  productName: string
  regular_price: number
  discounted_price: number
  discount_percentage: number
}

export interface LandingPageSettings {
  timer: TimerSettings
}

// =============================================================================
// Section Props Types
// =============================================================================

/**
 * HeroSection - 문제 제기형 히어로
 * @file components/landing/HeroSection.tsx
 */
export interface HeroSectionProps {
  pricing: ProductPricing
  images?: LandingImage[]
}

export interface LandingImage {
  url: string
  alt: string
  order: number
}

/**
 * EmpathySection - 운세를 보는 진짜 이유
 * @file components/landing/EmpathySection.tsx
 * 정적 콘텐츠, props 없음
 */
// No props needed

/**
 * ProblemSection1 - 단식판단의 함정
 * @file components/landing/ProblemSection1.tsx
 * 정적 콘텐츠, props 없음
 */
// No props needed

/**
 * ProblemSection2 - AI 운세의 구조적 한계
 * @file components/landing/ProblemSection2.tsx
 * 정적 콘텐츠, props 없음
 */
// No props needed

/**
 * DifferentiatorSection - 6가지 차별점 + 중간 CTA
 * @file components/landing/DifferentiatorSection.tsx
 */
export interface DifferentiatorSectionProps {
  pricing: ProductPricing
}

export interface Differentiator {
  id: string
  number: number
  title: string
  subtitle: string
  description: string
  points?: string[]
}

/**
 * ReportPreviewSection - 리포트 예시
 * @file components/landing/ReportPreviewSection.tsx
 * 정적 콘텐츠, props 없음
 */
export interface ThemeExample {
  palace: string       // 유년명궁 위치 (한자)
  palaceKorean: string // 한글 이름
  theme: string        // 2026년 테마
}

/**
 * ReportStructureSection - 4단계 구성 안내
 * @file components/landing/ReportStructureSection.tsx
 * 정적 콘텐츠, props 없음
 */
export interface ReportStep {
  number: number
  icon: string
  title: string
  description: string
  highlight?: string
}

/**
 * TeamStorySection - 팀 스토리 + 한계 인정
 * @file components/landing/TeamStorySection.tsx
 */
export interface TeamStorySectionProps {
  pricing: ProductPricing
}

export interface TeamMember {
  role: string
  title: string
  description: string
}

/**
 * TestimonialsSection - 후기 5개
 * @file components/landing/TestimonialsSection.tsx
 */
export interface TestimonialsSectionProps {
  testimonials?: Testimonial[]  // 향후 DB 연동 시 사용
}

export interface Testimonial {
  id: string
  quote: string
  highlight: string  // 강조 텍스트 (제목)
  author: string
  rating?: number  // 별점 (1-5, 기본값 5)
}

/**
 * PricingSection - 가격 & 최종 CTA
 * @file components/landing/PricingSection.tsx
 */
export interface PricingSectionProps {
  pricing: ProductPricing
}

/**
 * FAQSection - FAQ 8문항
 * @file components/landing/FAQSection.tsx
 */
export interface FAQSectionProps {
  faqs?: FAQ[]  // 향후 관리자 연동 시 사용
}

export interface FAQ {
  id: string
  question: string
  answer: string
  order?: number
}

// =============================================================================
// Common Component Props
// =============================================================================

/**
 * SectionContainer - 섹션 래퍼
 * @file components/landing/common/SectionContainer.tsx
 */
export interface SectionContainerProps {
  children: React.ReactNode
  className?: string
  background?: 'primary' | 'secondary' | 'gradient'
  padding?: 'sm' | 'md' | 'lg'
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  id?: string
}

/**
 * SectionHeader - 섹션 헤더
 * @file components/landing/common/SectionHeader.tsx
 */
export interface SectionHeaderProps {
  title: string
  subtitle?: string
  highlight?: string  // 금색 강조 텍스트
  align?: 'left' | 'center'
  className?: string
}

/**
 * QuoteBlock - 인용문 블록
 * @file components/landing/common/QuoteBlock.tsx
 */
export interface QuoteBlockProps {
  children: React.ReactNode
  variant?: 'default' | 'emphasis' | 'criticism'
  className?: string
}

/**
 * CTAButton - CTA 버튼
 * @file components/landing/common/CTAButton.tsx
 */
export interface CTAButtonProps {
  children: React.ReactNode
  onClick?: () => void
  href?: string
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  disabled?: boolean
  fullWidth?: boolean
  className?: string
}

/**
 * PriceDisplay - 가격 표시
 * @file components/landing/common/PriceDisplay.tsx
 */
export interface PriceDisplayProps {
  regularPrice: number
  discountedPrice: number
  discountPercentage: number
  showTimer?: boolean
  compact?: boolean
  className?: string
}

// =============================================================================
// Timer Hook Types
// =============================================================================

export interface TimerState {
  hours: number
  minutes: number
  seconds: number
  isExpired: boolean
  totalSeconds: number
}

// =============================================================================
// Content Data Types (정적 콘텐츠)
// =============================================================================

/**
 * 공감 섹션 인용문
 */
export interface EmpathyQuote {
  text: string
  emphasis?: boolean
}

/**
 * 문제 제기 포인트
 */
export interface ProblemPoint {
  title: string
  description: string
  isWrong?: boolean
}

/**
 * 차별점 데이터 (핵심 3개로 축소)
 * UX/UI 가이드: 정보 밀도 줄이기 위해 6개 → 3개
 */
export const DIFFERENTIATORS: Differentiator[] = [
  {
    id: 'manseryeok-engine',
    number: 1,
    title: '만세력 엔진',
    subtitle: '정확한 사주 계산이 기본입니다',
    description: '용신 분석의 첫 단계는 정확한 사주입니다. 남의 데이터를 가져다 쓰는 게 아니라, 역법 기반으로 직접 계산합니다.',
    points: [
      '절입시각 정밀 계산',
      '시차 보정 적용'
    ]
  },
  {
    id: 'ziwei-engine',
    number: 2,
    title: '자미두수 명반 엔진',
    subtitle: '월별 흐름을 보려면 필요합니다',
    description: '명리학으로 대운까지 보고, 자미두수로 세운 흐름을 봅니다. 이게 있어야 "3월은 조심, 7월은 기회" 같은 구체적 시기를 말씀드릴 수 있습니다.',
    points: [
      '12개월 월별 흐름 분석',
      '명리 + 자미두수 교차 검증'
    ]
  },
  {
    id: 'yongshin-analysis',
    number: 3,
    title: '용신 + 원국 + 세운 통합 분석',
    subtitle: '용신만 아는 걸로는 부족합니다',
    description: '용신이 원국과 어떻게 작용하는지, 세운이 들어왔을 때 함께 어떻게 변하는지까지 봅니다. 그래야 "용신운인데 왜 안 좋지?" 같은 함정을 피할 수 있습니다.',
    points: [
      '용신 + 원국 상호작용 분석',
      '세운 변화에 따른 길흉 판단'
    ]
  },
  {
    id: 'expert-system',
    number: 4,
    title: '30년 경력 전문가 해석 체계',
    subtitle: '단식 판단을 피하려면 경험이 필요합니다',
    description: '십성 나열, 신살 공포, 개념 충돌 없이 일관된 해석을 하려면 체계가 필요합니다. 30년 경력 스승님의 해석 패턴을 적용했습니다.',
    points: [
      '실전 검증된 해석 패턴',
      '일관된 분석 체계'
    ]
  }
]

/**
 * 유년명궁별 테마 예시
 */
export const THEME_EXAMPLES: ThemeExample[] = [
  { palace: '官祿宮', palaceKorean: '관록궁', theme: '커리어 재정립의 해' },
  { palace: '財帛宮', palaceKorean: '재백궁', theme: '재물 흐름 변화의 해' },
  { palace: '夫妻宮', palaceKorean: '부처궁', theme: '관계가 중심이 되는 해' },
  { palace: '福德宮', palaceKorean: '복덕궁', theme: '내면 정비의 해' },
  { palace: '遷移宮', palaceKorean: '천이궁', theme: '변화와 이동의 해' },
  { palace: '疾厄宮', palaceKorean: '질액궁', theme: '건강과 리듬 점검의 해' },
]

/**
 * 리포트 구성 4단계
 */
export const REPORT_STEPS: ReportStep[] = [
  {
    number: 1,
    icon: '🎯',
    title: '2026년, 나의 테마',
    description: '올해 내 인생을 관통하는 키워드는 무엇인가? 자미두수 유년명궁 기반으로 도출한 올해의 핵심 테마를 알려드립니다.',
    highlight: '한 문장으로 올해가 정리됩니다'
  },
  {
    number: 2,
    icon: '📖',
    title: '예상 시나리오',
    description: '이 테마 안에서 펼쳐질 수 있는 구체적인 상황들을 안내합니다. 기회, 조심해야 할 상황, 선택의 갈림길을 제시합니다.',
  },
  {
    number: 3,
    icon: '📅',
    title: '월별 흐름',
    description: '1월부터 12월까지, 월별로 어떤 흐름이 오는지 상세하게 분석합니다. 기회가 오는 달, 조심해야 할 시기, 중요한 결정 타이밍.',
    highlight: '타이밍을 알면, 같은 노력도 결과가 달라집니다'
  },
  {
    number: 4,
    icon: '💼💕🏥',
    title: '주제별 운세',
    description: '재물, 연애, 건강, 직장, 가정... 각 영역별 운세를 테마와 월별 흐름의 맥락 안에서 풀어드립니다.',
  }
]

/**
 * 팀 멤버 정보
 */
export const TEAM_MEMBERS: TeamMember[] = [
  {
    role: '대표',
    title: '대표',
    description: '철학·심리학 전공 / 명리학·자미두수 15년 연구 / AI 스타트업 창업 경험'
  },
  {
    role: 'ai_team',
    title: 'AI 개발팀',
    description: '국내 최상위권 대학 석·박사 출신 / 대기업 AI 개발 경력 / 각자 10년 이상 명리학 공부'
  },
  {
    role: 'advisor',
    title: '자문',
    description: '30년 이상 명리·자미두수 연구 / 수만 건 실전 상담 사례 보유'
  }
]

// =============================================================================
// 리뷰/FAQ 데이터는 DB(landing_sections 테이블)에서 관리됩니다.
// 데이터 위치: landing_sections WHERE section_key IN ('testimonials', 'faq')
// 마이그레이션: supabase/migrations/20251227120000_update_testimonials_faq_content.sql
// =============================================================================
