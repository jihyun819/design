/**
 * Point Types 테스트
 * 포인트 시스템 타입 정의 검증
 */

import type {
  PointTransaction,
  PointTransactionType,
  PointTier,
  BlogReviewPointTiers,
  SecurityPolicies,
  GiftiExchange,
  GrantPointsRequest,
  SecurityCheckResult,
  PointBalanceResponse,
  PointHistoryResponse,
  GrantPointsResponse,
} from '@/types/point'

describe('Point Types', () => {
  describe('PointTransactionType', () => {
    it('should define all required transaction types', () => {
      const validTypes: PointTransactionType[] = [
        'blog_review',
        'internal_review',
        'referral',
        'admin_grant',
        'gifti_exchange',
        'adjustment',
      ]

      // 각 타입이 유효한지 확인 (TypeScript 타입 체크)
      expect(validTypes).toHaveLength(6)
    })
  })

  describe('PointTransaction', () => {
    it('should have correct structure', () => {
      const mockTransaction: PointTransaction = {
        id: 'test-id',
        user_id: 'user-123',
        amount: 5000,
        balance_after: 10000,
        transaction_type: 'blog_review',
        reference_type: 'external_review',
        reference_id: 'review-456',
        description: '블로그 리뷰 승인 - A등급',
        metadata: { tier_id: 'A', tier_name: 'A등급 (우수)' },
        created_at: '2025-12-23T10:00:00Z',
      }

      expect(mockTransaction.id).toBe('test-id')
      expect(mockTransaction.amount).toBe(5000)
      expect(mockTransaction.transaction_type).toBe('blog_review')
    })

    it('should allow optional fields to be undefined', () => {
      const minimalTransaction: PointTransaction = {
        id: 'test-id',
        user_id: 'user-123',
        amount: -1000,
        balance_after: 4000,
        transaction_type: 'gifti_exchange',
        description: '기프티콘 교환',
        created_at: '2025-12-23T10:00:00Z',
      }

      expect(minimalTransaction.reference_type).toBeUndefined()
      expect(minimalTransaction.reference_id).toBeUndefined()
      expect(minimalTransaction.metadata).toBeUndefined()
    })
  })

  describe('PointTier', () => {
    it('should define tier structure correctly', () => {
      const tierA: PointTier = {
        id: 'A',
        name: 'A등급 (우수)',
        points: 5000,
        description: '80점 이상',
        min_score: 80,
      }

      expect(tierA.points).toBe(5000)
      expect(tierA.min_score).toBe(80)
    })
  })

  describe('BlogReviewPointTiers', () => {
    it('should contain array of tiers', () => {
      const policy: BlogReviewPointTiers = {
        tiers: [
          { id: 'A', name: 'A등급', points: 5000, description: '80점 이상', min_score: 80 },
          { id: 'B', name: 'B등급', points: 3000, description: '50-79점', min_score: 50 },
          { id: 'C', name: 'C등급', points: 1000, description: '0-49점', min_score: 0 },
        ],
      }

      expect(policy.tiers).toHaveLength(3)
      expect(policy.tiers[0].points).toBe(5000)
    })
  })

  describe('SecurityPolicies', () => {
    it('should define all security thresholds', () => {
      const policy: SecurityPolicies = {
        max_points_per_day: 20000,
        max_exchanges_per_day: 5,
        max_reviews_per_week: 3,
        suspicious_threshold: {
          points_per_hour: 10000,
          exchanges_per_hour: 3,
        },
        auto_block_on_critical: true,
      }

      expect(policy.max_points_per_day).toBe(20000)
      expect(policy.max_exchanges_per_day).toBe(5)
      expect(policy.suspicious_threshold.points_per_hour).toBe(10000)
    })
  })

  describe('GiftiExchange', () => {
    it('should track exchange status correctly', () => {
      const pendingExchange: GiftiExchange = {
        id: 'exchange-1',
        user_id: 'user-123',
        goods_code: 'STARBUCKS_5000',
        goods_name: '스타벅스 아메리카노',
        point_cost: 7500,
        phone_number: '01012345678',
        status: 'pending',
        created_at: '2025-12-23T10:00:00Z',
      }

      expect(pendingExchange.status).toBe('pending')

      const completedExchange: GiftiExchange = {
        ...pendingExchange,
        id: 'exchange-2',
        status: 'completed',
        point_transaction_id: 'tx-123',
        giftishow_response: { tr_no: 'GS123456' },
        completed_at: '2025-12-23T10:01:00Z',
      }

      expect(completedExchange.status).toBe('completed')
      expect(completedExchange.giftishow_response).toHaveProperty('tr_no')
    })

    it('should handle failed exchange', () => {
      const failedExchange: GiftiExchange = {
        id: 'exchange-3',
        user_id: 'user-123',
        goods_code: 'STARBUCKS_5000',
        goods_name: '스타벅스 아메리카노',
        point_cost: 7500,
        phone_number: '01012345678',
        status: 'failed',
        error_message: '비즈머니 잔액 부족',
        created_at: '2025-12-23T10:00:00Z',
      }

      expect(failedExchange.status).toBe('failed')
      expect(failedExchange.error_message).toBe('비즈머니 잔액 부족')
    })
  })

  describe('GrantPointsRequest', () => {
    it('should have required fields', () => {
      const request: GrantPointsRequest = {
        user_id: 'user-123',
        amount: 5000,
        transaction_type: 'blog_review',
        description: '블로그 리뷰 승인',
      }

      expect(request.user_id).toBeDefined()
      expect(request.amount).toBeGreaterThan(0)
    })
  })

  describe('SecurityCheckResult', () => {
    it('should indicate blocked status', () => {
      const blocked: SecurityCheckResult = {
        blocked: true,
        suspicious: false,
        reason: 'daily_limit_exceeded',
        description: '일일 한도 초과',
      }

      expect(blocked.blocked).toBe(true)
    })

    it('should indicate suspicious activity', () => {
      const suspicious: SecurityCheckResult = {
        blocked: false,
        suspicious: true,
        severity: 'medium',
        description: '1시간 내 과도한 포인트 적립',
      }

      expect(suspicious.suspicious).toBe(true)
      expect(suspicious.severity).toBe('medium')
    })

    it('should pass clean check', () => {
      const clean: SecurityCheckResult = {
        blocked: false,
        suspicious: false,
      }

      expect(clean.blocked).toBe(false)
      expect(clean.suspicious).toBe(false)
    })
  })

  describe('API Response Types', () => {
    it('PointBalanceResponse should have balance', () => {
      const success: PointBalanceResponse = {
        success: true,
        balance: 10000,
      }

      expect(success.balance).toBe(10000)

      const failure: PointBalanceResponse = {
        success: false,
        balance: 0,
        error: '프로필 조회 실패',
      }

      expect(failure.success).toBe(false)
      expect(failure.error).toBeDefined()
    })

    it('PointHistoryResponse should have transactions array', () => {
      const response: PointHistoryResponse = {
        success: true,
        transactions: [
          {
            id: 'tx-1',
            user_id: 'user-123',
            amount: 5000,
            balance_after: 5000,
            transaction_type: 'blog_review',
            description: '테스트',
            created_at: '2025-12-23T10:00:00Z',
          },
        ],
        total_count: 1,
      }

      expect(response.transactions).toHaveLength(1)
      expect(response.total_count).toBe(1)
    })

    it('GrantPointsResponse should include new balance', () => {
      const success: GrantPointsResponse = {
        success: true,
        transaction: {
          id: 'tx-1',
          user_id: 'user-123',
          amount: 5000,
          balance_after: 15000,
          transaction_type: 'blog_review',
          description: '테스트',
          created_at: '2025-12-23T10:00:00Z',
        },
        new_balance: 15000,
      }

      expect(success.new_balance).toBe(15000)
    })
  })
})
