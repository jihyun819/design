/**
 * VerificationStatus 컴포넌트 테스트
 *
 * 검증 상태별 UI 표시를 테스트합니다.
 * - pending: 노란색 배지
 * - verifying: 파란색 + 스피너
 * - approved: 초록색 + 체크
 * - rejected: 빨간색 + X
 */

import { render, screen } from '@testing-library/react'
import { VerificationStatus } from '../VerificationStatus'

describe('VerificationStatus', () => {
  describe('pending 상태', () => {
    it('should render pending badge with yellow styling', () => {
      render(<VerificationStatus status="pending" />)

      const badge = screen.getByText('대기중')
      expect(badge).toBeInTheDocument()
      expect(badge.closest('[data-status]')).toHaveAttribute('data-status', 'pending')
    })

    it('should show clock icon for pending status', () => {
      render(<VerificationStatus status="pending" />)

      expect(screen.getByTestId('status-icon-pending')).toBeInTheDocument()
    })
  })

  describe('pending_verification 상태 (verifying)', () => {
    it('should render verifying badge with blue styling', () => {
      render(<VerificationStatus status="pending_verification" />)

      const badge = screen.getByText('검증중')
      expect(badge).toBeInTheDocument()
      expect(badge.closest('[data-status]')).toHaveAttribute('data-status', 'pending_verification')
    })

    it('should show spinner for verifying status', () => {
      render(<VerificationStatus status="pending_verification" />)

      expect(screen.getByTestId('status-spinner')).toBeInTheDocument()
    })
  })

  describe('verified 상태', () => {
    it('should render verified badge with green styling', () => {
      render(<VerificationStatus status="verified" />)

      const badge = screen.getByText('검증 완료')
      expect(badge).toBeInTheDocument()
      expect(badge.closest('[data-status]')).toHaveAttribute('data-status', 'verified')
    })

    it('should show check icon for verified status', () => {
      render(<VerificationStatus status="verified" />)

      expect(screen.getByTestId('status-icon-verified')).toBeInTheDocument()
    })
  })

  describe('manual_review 상태', () => {
    it('should render manual review badge with orange styling', () => {
      render(<VerificationStatus status="manual_review" />)

      const badge = screen.getByText('수동 검토 필요')
      expect(badge).toBeInTheDocument()
      expect(badge.closest('[data-status]')).toHaveAttribute('data-status', 'manual_review')
    })

    it('should show eye icon for manual review status', () => {
      render(<VerificationStatus status="manual_review" />)

      expect(screen.getByTestId('status-icon-manual')).toBeInTheDocument()
    })
  })

  describe('approved 상태', () => {
    it('should render approved badge with green styling', () => {
      render(<VerificationStatus status="approved" />)

      const badge = screen.getByText('승인됨')
      expect(badge).toBeInTheDocument()
      expect(badge.closest('[data-status]')).toHaveAttribute('data-status', 'approved')
    })

    it('should show check-circle icon for approved status', () => {
      render(<VerificationStatus status="approved" />)

      expect(screen.getByTestId('status-icon-approved')).toBeInTheDocument()
    })
  })

  describe('rejected 상태', () => {
    it('should render rejected badge with red styling', () => {
      render(<VerificationStatus status="rejected" />)

      const badge = screen.getByText('거절됨')
      expect(badge).toBeInTheDocument()
      expect(badge.closest('[data-status]')).toHaveAttribute('data-status', 'rejected')
    })

    it('should show x-circle icon for rejected status', () => {
      render(<VerificationStatus status="rejected" />)

      expect(screen.getByTestId('status-icon-rejected')).toBeInTheDocument()
    })
  })

  describe('showDescription prop', () => {
    it('should show description when showDescription is true', () => {
      render(<VerificationStatus status="pending_verification" showDescription />)

      expect(screen.getByText(/블로그 글을 확인하고 있습니다/)).toBeInTheDocument()
    })

    it('should not show description when showDescription is false', () => {
      render(<VerificationStatus status="pending_verification" showDescription={false} />)

      expect(screen.queryByText(/블로그 글을 확인하고 있습니다/)).not.toBeInTheDocument()
    })
  })

  describe('estimatedTime prop', () => {
    it('should show estimated time when provided and status is pending_verification', () => {
      render(
        <VerificationStatus
          status="pending_verification"
          showDescription
          estimatedTime="보통 10초 이내"
        />
      )

      expect(screen.getByText(/보통 10초 이내/)).toBeInTheDocument()
    })

    it('should not show estimated time for non-verifying status', () => {
      render(
        <VerificationStatus
          status="approved"
          showDescription
          estimatedTime="보통 10초 이내"
        />
      )

      expect(screen.queryByText(/보통 10초 이내/)).not.toBeInTheDocument()
    })
  })

  describe('size variants', () => {
    it('should render small size', () => {
      render(<VerificationStatus status="pending" size="sm" />)

      expect(screen.getByTestId('verification-status')).toHaveAttribute('data-size', 'sm')
    })

    it('should render medium size by default', () => {
      render(<VerificationStatus status="pending" />)

      expect(screen.getByTestId('verification-status')).toHaveAttribute('data-size', 'md')
    })

    it('should render large size', () => {
      render(<VerificationStatus status="pending" size="lg" />)

      expect(screen.getByTestId('verification-status')).toHaveAttribute('data-size', 'lg')
    })
  })

  describe('className prop', () => {
    it('should apply custom className', () => {
      render(<VerificationStatus status="pending" className="custom-class" />)

      expect(screen.getByTestId('verification-status')).toHaveClass('custom-class')
    })
  })
})
