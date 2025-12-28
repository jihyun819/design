/**
 * 관리자 API 통합 테스트 유틸리티
 *
 * 테스트 헬퍼 함수 및 데이터 생성기
 */

import type { MockUser } from './setup'

/**
 * 포인트 트랜잭션 Mock 데이터 생성
 */
export interface MockPointTransaction {
  id: string
  amount: number
  formattedAmount: string
  balanceAfter: number
  transactionType: string
  transactionTypeLabel: string
  referenceType: string | null
  referenceId: string | null
  description: string
  createdAt: string
}

export const createMockPointTransaction = (
  overrides?: Partial<MockPointTransaction>
): MockPointTransaction => ({
  id: `tx-${Date.now()}`,
  amount: 5000,
  formattedAmount: '+5,000P',
  balanceAfter: 15000,
  transactionType: 'blog_review',
  transactionTypeLabel: '블로그 리뷰',
  referenceType: 'external_review',
  referenceId: `review-${Date.now()}`,
  description: '블로그 리뷰 승인',
  createdAt: new Date().toISOString(),
  ...overrides,
})

/**
 * 외부 리뷰 Mock 데이터 생성
 */
export interface MockExternalReview {
  id: string
  user_id: string
  report_id: string
  blog_url: string
  title_extracted: string
  content_extracted: string
  keyword_matched: boolean
  status: 'pending' | 'approved' | 'rejected'
  payback_amount: number | null
  payback_status: 'pending' | 'paid' | 'failed' | null
  admin_comment: string | null
  auto_tier_score: number
  auto_tier_id: string | null
  tier_calculation: Record<string, unknown> | null
  created_at: string
  verified_at: string | null
}

export const createMockExternalReview = (
  overrides?: Partial<MockExternalReview>
): MockExternalReview => ({
  id: `review-${Date.now()}`,
  user_id: 'user-456',
  report_id: 'report-789',
  blog_url: 'https://blog.example.com/review',
  title_extracted: '럭키베리 사주 리뷰',
  content_extracted: '정말 정확한 사주 풀이였습니다...',
  keyword_matched: true,
  status: 'pending',
  payback_amount: null,
  payback_status: null,
  admin_comment: null,
  auto_tier_score: 85,
  auto_tier_id: 'tier_a',
  tier_calculation: {
    tierId: 'tier_a',
    tierScore: 85,
    factors: { content_length: 30, keyword_match: 35, image_count: 20 },
  },
  created_at: new Date().toISOString(),
  verified_at: null,
  ...overrides,
})

/**
 * 포인트 등급 Mock 데이터
 */
export interface MockPointTier {
  id: string
  name: string
  points: number
  min_score: number
  description: string
}

export const mockPointTiers: MockPointTier[] = [
  {
    id: 'tier_a',
    name: 'A등급',
    points: 10000,
    min_score: 80,
    description: '상세하고 완성도 높은 리뷰',
  },
  {
    id: 'tier_b',
    name: 'B등급',
    points: 7000,
    min_score: 60,
    description: '적절한 분량의 리뷰',
  },
  {
    id: 'tier_c',
    name: 'C등급',
    points: 5000,
    min_score: 0,
    description: '기본 요건 충족 리뷰',
  },
]

/**
 * Mock Supabase 쿼리 빌더 생성
 */
export const createMockQueryBuilder = <T>(
  data: T | null,
  error: { code?: string; message: string } | null = null
) => {
  const builder = {
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    neq: jest.fn().mockReturnThis(),
    gte: jest.fn().mockReturnThis(),
    lte: jest.fn().mockReturnThis(),
    gt: jest.fn().mockReturnThis(),
    lt: jest.fn().mockReturnThis(),
    in: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    range: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data, error }),
    maybeSingle: jest.fn().mockResolvedValue({ data, error }),
  }

  return {
    from: jest.fn().mockReturnValue(builder),
    builder,
  }
}

/**
 * API 응답 검증 헬퍼
 */
export const expectSuccessResponse = async (
  response: { status: number; json: () => Promise<unknown> },
  expectedData: Record<string, unknown>
) => {
  expect(response.status).toBe(200)
  const data = await response.json()
  expect(data).toMatchObject({
    success: true,
    ...expectedData,
  })
}

export const expectErrorResponse = async (
  response: { status: number; json: () => Promise<unknown> },
  expectedStatus: number,
  expectedError?: string
) => {
  expect(response.status).toBe(expectedStatus)
  const data = (await response.json()) as { error?: string }
  if (expectedError) {
    expect(data.error).toBe(expectedError)
  }
}

/**
 * 타임스탬프 생성 헬퍼
 */
export const createTimestamp = (daysAgo = 0): string => {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  return date.toISOString()
}
