/**
 * VerificationFailureDetail 컴포넌트 테스트
 *
 * 검증 실패 시 상세 안내를 테스트합니다.
 * - 거절 사유 표시
 * - 재제출 가이드
 * - 필수 키워드 체크리스트 안내
 */

import { render, screen, fireEvent } from '@testing-library/react'
import { VerificationFailureDetail } from '../VerificationFailureDetail'

describe('VerificationFailureDetail', () => {
  const defaultProps = {
    status: 'rejected' as const,
    adminComment: '키워드가 부족합니다.',
    failedRules: [
      {
        rule_id: 'rule_1',
        rule_name: '서비스명 포함',
        passed: false,
        message: '"럭키베리" 키워드가 포함되어야 합니다.',
        keyword_frequencies: [
          { keyword: '럭키베리', count: 0 },
          { keyword: 'luckyberry', count: 0 },
        ],
      },
      {
        rule_id: 'rule_2',
        rule_name: '운세 관련 키워드',
        passed: false,
        message: '운세 관련 키워드가 1개 이상 필요합니다.',
        keyword_frequencies: [
          { keyword: '신년운세', count: 0 },
          { keyword: '사주', count: 0 },
        ],
      },
    ],
  }

  describe('rejected 상태', () => {
    it('should render rejection notice', () => {
      render(<VerificationFailureDetail {...defaultProps} />)

      expect(screen.getByText('리뷰가 거절되었습니다')).toBeInTheDocument()
    })

    it('should display admin comment', () => {
      render(<VerificationFailureDetail {...defaultProps} />)

      expect(screen.getByText('키워드가 부족합니다.')).toBeInTheDocument()
    })

    it('should show failed rules', () => {
      render(<VerificationFailureDetail {...defaultProps} />)

      expect(screen.getByText('서비스명 포함')).toBeInTheDocument()
      expect(screen.getByText('운세 관련 키워드')).toBeInTheDocument()
    })

    it('should show keyword frequencies', () => {
      render(<VerificationFailureDetail {...defaultProps} />)

      expect(screen.getByText('럭키베리')).toBeInTheDocument()
      expect(screen.getByText('luckyberry')).toBeInTheDocument()
    })
  })

  describe('manual_review 상태', () => {
    it('should render manual review notice', () => {
      render(
        <VerificationFailureDetail
          status="manual_review"
          failedRules={defaultProps.failedRules}
        />
      )

      expect(screen.getByText('추가 검토가 필요합니다')).toBeInTheDocument()
    })

    it('should show improvement suggestions', () => {
      render(
        <VerificationFailureDetail
          status="manual_review"
          failedRules={defaultProps.failedRules}
        />
      )

      expect(screen.getByText(/아래 조건을 충족하면 승인 가능성이 높아집니다/)).toBeInTheDocument()
    })
  })

  describe('URL 접근 불가 에러', () => {
    it('should display URL access error message', () => {
      render(
        <VerificationFailureDetail
          status="rejected"
          adminComment="블로그 URL에 접근할 수 없습니다."
          errorType="url_access_failed"
        />
      )

      expect(screen.getByText('블로그 URL에 접근할 수 없습니다.')).toBeInTheDocument()
      expect(screen.getByText(/URL이 올바른지 확인/)).toBeInTheDocument()
    })

    it('should show URL troubleshooting tips', () => {
      render(
        <VerificationFailureDetail
          status="rejected"
          errorType="url_access_failed"
        />
      )

      expect(screen.getByText(/비공개 글인 경우 공개로 변경/)).toBeInTheDocument()
    })
  })

  describe('재제출 가이드', () => {
    it('should show resubmit guide when onResubmit is provided', () => {
      const onResubmit = jest.fn()
      render(<VerificationFailureDetail {...defaultProps} onResubmit={onResubmit} />)

      expect(screen.getByText('다시 제출하기')).toBeInTheDocument()
    })

    it('should call onResubmit when button is clicked', () => {
      const onResubmit = jest.fn()
      render(<VerificationFailureDetail {...defaultProps} onResubmit={onResubmit} />)

      const button = screen.getByRole('button', { name: /다시 제출하기/ })
      fireEvent.click(button)

      expect(onResubmit).toHaveBeenCalledTimes(1)
    })

    it('should not show resubmit button when onResubmit is not provided', () => {
      render(<VerificationFailureDetail {...defaultProps} onResubmit={undefined} />)

      expect(screen.queryByRole('button', { name: /다시 제출하기/ })).not.toBeInTheDocument()
    })
  })

  describe('필수 키워드 체크리스트', () => {
    it('should display checklist with passed/failed indicators', () => {
      const propsWithMixedRules = {
        ...defaultProps,
        failedRules: [
          {
            rule_id: 'rule_1',
            rule_name: '서비스명 포함',
            passed: true,
            message: '통과',
            keyword_frequencies: [{ keyword: '럭키베리', count: 2 }],
          },
          {
            rule_id: 'rule_2',
            rule_name: '운세 키워드',
            passed: false,
            message: '미충족',
            keyword_frequencies: [{ keyword: '신년운세', count: 0 }],
          },
        ],
      }

      render(<VerificationFailureDetail {...propsWithMixedRules} />)

      // 통과한 규칙에 체크 표시
      expect(screen.getByTestId('rule-passed-rule_1')).toBeInTheDocument()
      // 실패한 규칙에 X 표시
      expect(screen.getByTestId('rule-failed-rule_2')).toBeInTheDocument()
    })

    it('should show keyword count for each keyword', () => {
      render(<VerificationFailureDetail {...defaultProps} />)

      // count가 0인 키워드들
      const zeroCountBadges = screen.getAllByText('0회')
      expect(zeroCountBadges.length).toBeGreaterThan(0)
    })
  })

  describe('접기/펼치기', () => {
    it('should be collapsible', () => {
      render(<VerificationFailureDetail {...defaultProps} collapsible />)

      const toggleButton = screen.getByRole('button', { name: /상세 보기/ })
      expect(toggleButton).toBeInTheDocument()
    })

    it('should toggle content visibility when clicked', () => {
      render(<VerificationFailureDetail {...defaultProps} collapsible />)

      // 초기에는 숨겨진 상태
      expect(screen.queryByText('서비스명 포함')).not.toBeInTheDocument()

      // 클릭하면 표시
      const toggleButton = screen.getByRole('button', { name: /상세 보기/ })
      fireEvent.click(toggleButton)

      expect(screen.getByText('서비스명 포함')).toBeInTheDocument()

      // 다시 클릭하면 숨김
      const hideButton = screen.getByRole('button', { name: /접기/ })
      fireEvent.click(hideButton)

      expect(screen.queryByText('서비스명 포함')).not.toBeInTheDocument()
    })

    it('should show content by default when not collapsible', () => {
      render(<VerificationFailureDetail {...defaultProps} collapsible={false} />)

      expect(screen.getByText('서비스명 포함')).toBeInTheDocument()
    })
  })

  describe('스타일링', () => {
    it('should apply custom className', () => {
      render(<VerificationFailureDetail {...defaultProps} className="custom-class" />)

      expect(screen.getByTestId('verification-failure-detail')).toHaveClass('custom-class')
    })
  })
})
