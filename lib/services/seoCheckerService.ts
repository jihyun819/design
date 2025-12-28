/**
 * SEO Checker Service
 *
 * 블로그 콘텐츠의 SEO 최적화 점수를 실시간으로 분석
 *
 * SOLID 원칙 적용:
 * - S (Single Responsibility): SEO 검증 로직만 담당
 * - O (Open/Closed): 새 규칙 추가 시 규칙 배열만 확장
 * - D (Dependency Inversion): 임계값을 상수로 분리
 *
 * @see frontend/lib/services/verificationService.ts 패턴 참고
 */

import type {
  BlogSEOInput,
  SEOCheckId,
  SEOCheckResult,
  SEOChecklistResult,
  SEOCheckRule,
  SEOCheckRuleGroup,
  SEOCheckCategory,
  SEOGrade,
} from '@/types/seo-checker'

// ============ 상수 ============

/** SEO 임계값 설정 */
export const SEO_THRESHOLDS = {
  TITLE_MIN: 50,
  TITLE_MAX: 60,
  TITLE_WARN_MAX: 70,
  DESC_MIN: 150,
  DESC_MAX: 160,
  DESC_WARN_MAX: 200,
  CONTENT_MIN_WORDS: 1000,
  EXCERPT_MIN: 50,
} as const

/** 등급 임계값 */
const GRADE_THRESHOLDS = {
  A: 90,
  B: 80,
  C: 70,
  D: 60,
} as const

/** 카테고리 이름 */
const CATEGORY_NAMES: Record<SEOCheckCategory, string> = {
  meta: '메타 정보',
  content: '콘텐츠 구조',
  links: '링크',
}

// ============ 헬퍼 함수 ============

/**
 * 마크다운에서 단어 수 계산 (한글 기준)
 * - 마크다운 문법 제거
 * - 공백 기준 단어 분리
 * - 한글은 글자 수 / 2로 대략 계산
 */
function countWords(markdown: string): number {
  // 마크다운 문법 제거
  const text = markdown
    .replace(/```[\s\S]*?```/g, '') // 코드 블록
    .replace(/`[^`]*`/g, '') // 인라인 코드
    .replace(/!\[.*?\]\(.*?\)/g, '') // 이미지
    .replace(/\[([^\]]*)\]\(.*?\)/g, '$1') // 링크 (텍스트만)
    .replace(/#{1,6}\s*/g, '') // 헤딩
    .replace(/[*_~]+/g, '') // 강조
    .replace(/>\s*/g, '') // 인용
    .replace(/[-*+]\s*/g, '') // 리스트
    .replace(/\|.*\|/g, '') // 테이블
    .replace(/\n+/g, ' ') // 줄바꿈
    .trim()

  // 한글 글자 수
  const koreanChars = (text.match(/[가-힣]/g) || []).length
  // 영어 단어 수
  const englishWords = (text.match(/[a-zA-Z]+/g) || []).length
  // 숫자 그룹 수
  const numbers = (text.match(/\d+/g) || []).length

  // 한글은 2글자 = 1단어로 계산
  return Math.floor(koreanChars / 2) + englishWords + numbers
}

/**
 * 마크다운에서 H2, H3 헤딩 추출
 */
function extractHeadings(markdown: string): { h2: number; h3: number } {
  const h2Matches = markdown.match(/^##\s+[^#]/gm) || []
  const h3Matches = markdown.match(/^###\s+[^#]/gm) || []

  return {
    h2: h2Matches.length,
    h3: h3Matches.length,
  }
}

/**
 * 마크다운에서 링크 추출
 */
function extractLinks(markdown: string): { internal: string[]; external: string[] } {
  const linkRegex = /\[([^\]]*)\]\(([^)]+)\)/g
  const internal: string[] = []
  const external: string[] = []

  let match
  while ((match = linkRegex.exec(markdown)) !== null) {
    const url = match[2]
    if (url.startsWith('http://') || url.startsWith('https://')) {
      // 외부 링크 (luckberry.kr 제외)
      if (!url.includes('luckberry.kr')) {
        external.push(url)
      } else {
        internal.push(url)
      }
    } else if (url.startsWith('/')) {
      // 내부 링크
      internal.push(url)
    }
  }

  return { internal, external }
}

/**
 * 마크다운에서 리스트/표 존재 여부 확인
 */
function hasListOrTable(markdown: string): { hasList: boolean; hasTable: boolean; listCount: number; tableCount: number } {
  // 리스트 (-, *, +, 숫자.)
  const listMatches = markdown.match(/^[\s]*[-*+]\s+.+$/gm) || []
  const numberedListMatches = markdown.match(/^[\s]*\d+\.\s+.+$/gm) || []
  const listCount = listMatches.length + numberedListMatches.length

  // 테이블 (| 로 시작하는 줄)
  const tableMatches = markdown.match(/^\|.+\|$/gm) || []
  const tableCount = tableMatches.length > 0 ? 1 : 0 // 테이블 존재 여부만

  return {
    hasList: listCount > 0,
    hasTable: tableCount > 0,
    listCount,
    tableCount,
  }
}

/**
 * 점수 → 등급 변환
 */
function scoreToGrade(score: number): SEOGrade {
  if (score >= GRADE_THRESHOLDS.A) return 'A'
  if (score >= GRADE_THRESHOLDS.B) return 'B'
  if (score >= GRADE_THRESHOLDS.C) return 'C'
  if (score >= GRADE_THRESHOLDS.D) return 'D'
  return 'F'
}

// ============ 개별 체크 규칙 (10개) ============

const seoCheckRules: SEOCheckRule[] = [
  // 1. SEO 제목 길이 (50-60자)
  {
    id: 'seo_title_length',
    name: 'SEO 제목 길이',
    category: 'meta',
    weight: 10,
    validate: (input: BlogSEOInput): SEOCheckResult => {
      const title = input.seoTitle || input.title
      const length = title.length
      const isPass = length >= SEO_THRESHOLDS.TITLE_MIN && length <= SEO_THRESHOLDS.TITLE_MAX
      const isWarning =
        length > 0 &&
        ((length < SEO_THRESHOLDS.TITLE_MIN && length >= 30) ||
          (length > SEO_THRESHOLDS.TITLE_MAX && length <= SEO_THRESHOLDS.TITLE_WARN_MAX))

      return {
        id: 'seo_title_length',
        name: 'SEO 제목 길이',
        category: 'meta',
        status: isPass ? 'pass' : isWarning ? 'warning' : 'fail',
        message: isPass
          ? '적절한 길이입니다'
          : length === 0
            ? '제목을 입력하세요'
            : `${length}자 (권장: ${SEO_THRESHOLDS.TITLE_MIN}-${SEO_THRESHOLDS.TITLE_MAX}자)`,
        currentValue: `${length}자`,
        targetValue: `${SEO_THRESHOLDS.TITLE_MIN}-${SEO_THRESHOLDS.TITLE_MAX}자`,
        weight: 10,
      }
    },
  },

  // 2. SEO 설명 길이 (150-160자)
  {
    id: 'seo_description_length',
    name: 'SEO 설명 길이',
    category: 'meta',
    weight: 10,
    validate: (input: BlogSEOInput): SEOCheckResult => {
      const length = input.seoDescription.length
      const isPass = length >= SEO_THRESHOLDS.DESC_MIN && length <= SEO_THRESHOLDS.DESC_MAX
      const isWarning =
        length > 0 &&
        ((length < SEO_THRESHOLDS.DESC_MIN && length >= 100) ||
          (length > SEO_THRESHOLDS.DESC_MAX && length <= SEO_THRESHOLDS.DESC_WARN_MAX))

      return {
        id: 'seo_description_length',
        name: 'SEO 설명 길이',
        category: 'meta',
        status: isPass ? 'pass' : isWarning ? 'warning' : 'fail',
        message: isPass
          ? '적절한 길이입니다'
          : length === 0
            ? '설명을 입력하세요'
            : `${length}자 (권장: ${SEO_THRESHOLDS.DESC_MIN}-${SEO_THRESHOLDS.DESC_MAX}자)`,
        currentValue: `${length}자`,
        targetValue: `${SEO_THRESHOLDS.DESC_MIN}-${SEO_THRESHOLDS.DESC_MAX}자`,
        weight: 10,
      }
    },
  },

  // 3. 본문 길이 (1000단어 이상)
  {
    id: 'content_length',
    name: '본문 길이',
    category: 'content',
    weight: 15,
    validate: (input: BlogSEOInput): SEOCheckResult => {
      const wordCount = countWords(input.content)
      const isPass = wordCount >= SEO_THRESHOLDS.CONTENT_MIN_WORDS
      const isWarning = wordCount >= SEO_THRESHOLDS.CONTENT_MIN_WORDS * 0.7 // 70% 이상

      return {
        id: 'content_length',
        name: '본문 길이',
        category: 'content',
        status: isPass ? 'pass' : isWarning ? 'warning' : 'fail',
        message: isPass
          ? `${wordCount.toLocaleString()}단어 - 충분합니다`
          : `${wordCount.toLocaleString()}단어 (권장: ${SEO_THRESHOLDS.CONTENT_MIN_WORDS.toLocaleString()}단어 이상)`,
        currentValue: `${wordCount.toLocaleString()}단어`,
        targetValue: `${SEO_THRESHOLDS.CONTENT_MIN_WORDS.toLocaleString()}단어 이상`,
        weight: 15,
      }
    },
  },

  // 4. 헤딩 구조 (H2, H3 사용)
  {
    id: 'heading_structure',
    name: '헤딩 구조',
    category: 'content',
    weight: 10,
    validate: (input: BlogSEOInput): SEOCheckResult => {
      const { h2, h3 } = extractHeadings(input.content)
      const hasH2 = h2 > 0
      const hasH3 = h3 > 0
      const isPass = hasH2 && hasH3
      const isWarning = hasH2 && !hasH3

      return {
        id: 'heading_structure',
        name: '헤딩 구조',
        category: 'content',
        status: isPass ? 'pass' : isWarning ? 'warning' : 'fail',
        message: isPass
          ? `H2: ${h2}개, H3: ${h3}개 - 좋은 구조입니다`
          : !hasH2
            ? 'H2 헤딩(##)을 추가하세요'
            : `H2: ${h2}개, H3: ${h3}개 - H3 추가 권장`,
        currentValue: `H2: ${h2}, H3: ${h3}`,
        targetValue: 'H2 + H3 사용',
        weight: 10,
      }
    },
  },

  // 5. 리스트/표 포함 여부
  {
    id: 'list_or_table',
    name: '리스트/표 포함',
    category: 'content',
    weight: 5,
    validate: (input: BlogSEOInput): SEOCheckResult => {
      const { hasList, hasTable, listCount } = hasListOrTable(input.content)
      const isPass = hasList || hasTable

      let currentValue = '없음'
      if (hasList && hasTable) {
        currentValue = `리스트 ${listCount}개 + 표`
      } else if (hasList) {
        currentValue = `리스트 ${listCount}개`
      } else if (hasTable) {
        currentValue = '표'
      }

      return {
        id: 'list_or_table',
        name: '리스트/표 포함',
        category: 'content',
        status: isPass ? 'pass' : 'fail',
        message: isPass ? '스캔 가능한 콘텐츠가 있습니다' : '리스트(-)나 표(|)를 추가하면 가독성이 향상됩니다',
        currentValue,
        targetValue: '1개 이상',
        weight: 5,
      }
    },
  },

  // 6. 외부 링크 (출처)
  {
    id: 'external_links',
    name: '외부 링크 (출처)',
    category: 'links',
    weight: 5,
    validate: (input: BlogSEOInput): SEOCheckResult => {
      const { external } = extractLinks(input.content)
      const isPass = external.length > 0

      return {
        id: 'external_links',
        name: '외부 링크 (출처)',
        category: 'links',
        status: isPass ? 'pass' : 'warning',
        message: isPass ? `${external.length}개의 외부 출처 링크` : '외부 출처 링크를 추가하면 신뢰도가 향상됩니다',
        currentValue: `${external.length}개`,
        targetValue: '1개 이상 권장',
        weight: 5,
      }
    },
  },

  // 7. 내부 링크
  {
    id: 'internal_links',
    name: '내부 링크',
    category: 'links',
    weight: 5,
    validate: (input: BlogSEOInput): SEOCheckResult => {
      const { internal } = extractLinks(input.content)
      const isPass = internal.length > 0

      return {
        id: 'internal_links',
        name: '내부 링크',
        category: 'links',
        status: isPass ? 'pass' : 'warning',
        message: isPass ? `${internal.length}개의 내부 링크` : '다른 블로그 글이나 서비스 페이지 링크를 추가하세요',
        currentValue: `${internal.length}개`,
        targetValue: '1개 이상 권장',
        weight: 5,
      }
    },
  },

  // 8. OG 이미지 설정
  {
    id: 'og_image',
    name: 'OG 이미지',
    category: 'meta',
    weight: 10,
    validate: (input: BlogSEOInput): SEOCheckResult => {
      const hasImage = input.ogImageUrl.trim().length > 0

      return {
        id: 'og_image',
        name: 'OG 이미지',
        category: 'meta',
        status: hasImage ? 'pass' : 'fail',
        message: hasImage ? 'SNS 공유용 이미지가 설정되었습니다' : 'SNS 공유 시 기본 이미지가 사용됩니다',
        currentValue: hasImage ? '설정됨' : '미설정',
        targetValue: '필수',
        weight: 10,
      }
    },
  },

  // 9. 키워드 사용 (title에 키워드 포함)
  {
    id: 'keyword_in_title',
    name: '키워드 포함 (제목)',
    category: 'meta',
    weight: 15,
    validate: (input: BlogSEOInput): SEOCheckResult => {
      if (input.keywords.length === 0) {
        return {
          id: 'keyword_in_title',
          name: '키워드 포함 (제목)',
          category: 'meta',
          status: 'warning',
          message: 'SEO 키워드를 입력하세요',
          currentValue: '키워드 없음',
          targetValue: '키워드 포함',
          weight: 15,
        }
      }

      const title = (input.seoTitle || input.title).toLowerCase()
      const matchedKeywords = input.keywords.filter((kw) => title.includes(kw.toLowerCase()))
      const isPass = matchedKeywords.length > 0

      return {
        id: 'keyword_in_title',
        name: '키워드 포함 (제목)',
        category: 'meta',
        status: isPass ? 'pass' : 'fail',
        message: isPass
          ? `"${matchedKeywords[0]}" 키워드 포함`
          : `제목에 키워드(${input.keywords.slice(0, 2).join(', ')})를 포함하세요`,
        currentValue: isPass ? `${matchedKeywords.length}개 포함` : '미포함',
        targetValue: '키워드 포함',
        weight: 15,
      }
    },
  },

  // 10. 요약(excerpt) 작성 여부
  {
    id: 'excerpt_exists',
    name: '요약 작성',
    category: 'meta',
    weight: 5,
    validate: (input: BlogSEOInput): SEOCheckResult => {
      const length = input.excerpt.trim().length
      const isPass = length >= SEO_THRESHOLDS.EXCERPT_MIN

      return {
        id: 'excerpt_exists',
        name: '요약 작성',
        category: 'meta',
        status: isPass ? 'pass' : 'fail',
        message: isPass ? `${length}자 - 적절합니다` : `${length}자 (최소 ${SEO_THRESHOLDS.EXCERPT_MIN}자 필요)`,
        currentValue: `${length}자`,
        targetValue: `${SEO_THRESHOLDS.EXCERPT_MIN}자 이상`,
        weight: 5,
      }
    },
  },
]

// ============ 메인 서비스 함수 ============

/**
 * 블로그 SEO 점수 분석
 * @param input - 블로그 폼 데이터
 * @returns SEOChecklistResult - 전체 점수 및 개별 결과
 */
export function analyzeBlogSEO(input: BlogSEOInput): SEOChecklistResult {
  const results = seoCheckRules.map((rule) => rule.validate(input))

  // 가중 점수 계산
  const totalWeight = results.reduce((sum, r) => sum + r.weight, 0)
  const earnedWeight = results.filter((r) => r.status === 'pass').reduce((sum, r) => sum + r.weight, 0)
  const warningWeight = results.filter((r) => r.status === 'warning').reduce((sum, r) => sum + r.weight * 0.5, 0) // warning은 50% 반영

  const score = Math.round(((earnedWeight + warningWeight) / totalWeight) * 100)
  const passedCount = results.filter((r) => r.status === 'pass').length

  return {
    score,
    passedCount,
    totalCount: results.length,
    results,
    grade: scoreToGrade(score),
  }
}

/**
 * 카테고리별 그룹화된 결과 반환
 * UI에서 카테고리별로 표시할 때 사용
 */
export function groupResultsByCategory(results: SEOCheckResult[]): SEOCheckRuleGroup[] {
  const categories: SEOCheckCategory[] = ['meta', 'content', 'links']

  return categories.map((category) => ({
    category,
    categoryName: CATEGORY_NAMES[category],
    results: results.filter((r) => r.category === category),
  }))
}

/**
 * 등급별 색상 반환
 */
export function getGradeColor(grade: SEOGrade): string {
  const colors: Record<SEOGrade, string> = {
    A: 'text-green-600',
    B: 'text-blue-600',
    C: 'text-yellow-600',
    D: 'text-orange-600',
    F: 'text-red-600',
  }
  return colors[grade]
}

/**
 * 등급별 배경색 반환
 */
export function getGradeBgColor(grade: SEOGrade): string {
  const colors: Record<SEOGrade, string> = {
    A: 'bg-green-100',
    B: 'bg-blue-100',
    C: 'bg-yellow-100',
    D: 'bg-orange-100',
    F: 'bg-red-100',
  }
  return colors[grade]
}
