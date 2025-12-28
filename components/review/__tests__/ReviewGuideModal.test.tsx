/**
 * ReviewGuideModal 컴포넌트 테스트
 *
 * 리뷰 작성 가이드 모달을 테스트합니다.
 * - 작성 가이드 안내
 * - 필수 키워드 목록
 * - 등급별 적립 포인트 안내
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ReviewGuideModal } from '../ReviewGuideModal'

describe('ReviewGuideModal', () => {
  const defaultKeywordRules = [
    {
      id: 'rule_1',
      name: '서비스명 포함',
      target: 'both' as const,
      condition: 'any_required' as const,
      keywords: ['럭키베리', 'luckyberry', 'LuckyBerry'],
      description: '서비스 이름이 포함되어야 합니다.',
      min_count: 1,
    },
    {
      id: 'rule_2',
      name: '운세 관련 키워드',
      target: 'content' as const,
      condition: 'any_required' as const,
      keywords: ['신년운세', '사주', '운세', '2025년 운세'],
      description: '운세 관련 키워드가 포함되어야 합니다.',
      min_count: 1,
    },
    {
      id: 'rule_3',
      name: '후기 키워드',
      target: 'content' as const,
      condition: 'any_optional' as const,
      keywords: ['후기', '리뷰', '사용기', '경험'],
      description: '후기 관련 키워드가 있으면 좋습니다.',
      min_count: 0,
    },
  ]

  const defaultTiers = [
    {
      id: 'tier_a',
      name: 'A등급',
      min_score: 80,
      points: 5000,
      description: '모든 필수 키워드 포함 + 권장 키워드 2개 이상',
    },
    {
      id: 'tier_b',
      name: 'B등급',
      min_score: 60,
      points: 3000,
      description: '모든 필수 키워드 포함 + 권장 키워드 1개',
    },
    {
      id: 'tier_c',
      name: 'C등급',
      min_score: 40,
      points: 1000,
      description: '필수 키워드만 포함',
    },
  ]

  describe('모달 열기/닫기', () => {
    it('should not render modal content when isOpen is false', () => {
      render(
        <ReviewGuideModal
          isOpen={false}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('should render modal content when isOpen is true', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('should call onClose when close button is clicked', () => {
      const onClose = jest.fn()
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={onClose}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      // X 아이콘이 있는 닫기 버튼 (헤더에 있는 버튼)
      const closeButtons = screen.getAllByRole('button', { name: /닫기/ })
      fireEvent.click(closeButtons[0]) // 헤더의 X 버튼

      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('should call onClose when backdrop is clicked', () => {
      const onClose = jest.fn()
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={onClose}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      const backdrop = screen.getByTestId('modal-backdrop')
      fireEvent.click(backdrop)

      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('작성 가이드 안내', () => {
    it('should display modal title', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      expect(screen.getByText('블로그 리뷰 작성 가이드')).toBeInTheDocument()
    })

    it('should show SEO optimization tips section', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      // A등급 달성 조건 (SEO 최적화) 섹션 표시
      expect(screen.getByText('A등급 달성 조건 (SEO 최적화)')).toBeInTheDocument()
    })

    it('should display recommended content length', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      // 2,000자 이상 작성 권장
      expect(screen.getByText(/2,000자 이상/)).toBeInTheDocument()
    })

    it('should show SEO optimization recommendations', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      // SEO 최적화 팁들
      expect(screen.getByText(/이미지에 대체 텍스트/)).toBeInTheDocument()
      expect(screen.getByText(/소제목/)).toBeInTheDocument()
    })
  })

  describe('필수 키워드 목록', () => {
    it('should display keyword rules section', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      expect(screen.getByText('필수 키워드')).toBeInTheDocument()
    })

    it('should show required keywords', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      expect(screen.getByText('럭키베리')).toBeInTheDocument()
      expect(screen.getByText('신년운세')).toBeInTheDocument()
    })

    it('should distinguish required and optional keywords', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      // 필수 규칙 표시
      expect(screen.getByTestId('rule-required-rule_1')).toBeInTheDocument()
      expect(screen.getByTestId('rule-required-rule_2')).toBeInTheDocument()

      // 선택 규칙 표시
      expect(screen.getByTestId('rule-optional-rule_3')).toBeInTheDocument()
    })

    it('should show rule descriptions', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      expect(screen.getByText('서비스 이름이 포함되어야 합니다.')).toBeInTheDocument()
    })
  })

  describe('등급별 적립 포인트 안내', () => {
    it('should display tier section', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      expect(screen.getByText('등급별 포인트')).toBeInTheDocument()
    })

    it('should show tier names', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      expect(screen.getByText('A등급')).toBeInTheDocument()
      expect(screen.getByText('B등급')).toBeInTheDocument()
      expect(screen.getByText('C등급')).toBeInTheDocument()
    })

    it('should show points for each tier', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      expect(screen.getByText(/5,000/)).toBeInTheDocument()
      expect(screen.getByText(/3,000/)).toBeInTheDocument()
      expect(screen.getByText(/1,000/)).toBeInTheDocument()
    })

    it('should show tier descriptions', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      expect(screen.getByText('모든 필수 키워드 포함 + 권장 키워드 2개 이상')).toBeInTheDocument()
    })
  })

  describe('로딩 상태', () => {
    it('should show loading state when loading is true', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={[]}
          tiers={[]}
          loading={true}
        />
      )

      expect(screen.getByTestId('guide-loading')).toBeInTheDocument()
    })
  })

  describe('빈 데이터', () => {
    it('should show empty state when no keyword rules provided', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={[]}
          tiers={defaultTiers}
        />
      )

      expect(screen.getByText(/키워드 규칙을 불러올 수 없습니다/)).toBeInTheDocument()
    })
  })

  describe('접근성', () => {
    it('should have proper aria attributes', () => {
      render(
        <ReviewGuideModal
          isOpen={true}
          onClose={() => {}}
          keywordRules={defaultKeywordRules}
          tiers={defaultTiers}
        />
      )

      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('aria-modal', 'true')
      expect(dialog).toHaveAttribute('aria-labelledby')
    })
  })
})
