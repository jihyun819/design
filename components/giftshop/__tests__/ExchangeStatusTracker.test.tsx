/**
 * ExchangeStatusTracker 컴포넌트 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ExchangeStatusTracker } from '../ExchangeStatusTracker'
import type { ExchangeHistoryItem } from '@/types/giftshop'

describe('ExchangeStatusTracker', () => {
  const baseItem: ExchangeHistoryItem = {
    id: 'ex-001',
    userId: 'user-001',
    goodsCode: 'GOODS001',
    goodsName: '아메리카노 Tall',
    goodsImgB: 'https://example.com/image.jpg',
    goodsComName: '스타벅스',
    pointCost: 5000,
    phoneNumber: '01012345678',
    status: 'completed',
    giftishowTrNo: 'TR123456',
    createdAt: '2024-01-15T10:30:00Z',
    completedAt: '2024-01-15T10:31:00Z',
  }

  const mockOnResend = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render product name', () => {
      render(<ExchangeStatusTracker item={baseItem} />)

      expect(screen.getByText('아메리카노 Tall')).toBeInTheDocument()
    })

    it('should render brand name', () => {
      render(<ExchangeStatusTracker item={baseItem} />)

      expect(screen.getByText('스타벅스')).toBeInTheDocument()
    })

    it('should render point cost', () => {
      render(<ExchangeStatusTracker item={baseItem} />)

      expect(screen.getByText(/5,000P/)).toBeInTheDocument()
    })

    it('should render phone number (masked)', () => {
      render(<ExchangeStatusTracker item={baseItem} />)

      // 전화번호는 마스킹되어야 함 (예: 010-****-5678)
      expect(screen.getByText(/010-\*{4}-5678/)).toBeInTheDocument()
    })

    it('should render product image when available', () => {
      render(<ExchangeStatusTracker item={baseItem} />)

      const image = screen.getByAltText('아메리카노 Tall')
      expect(image).toBeInTheDocument()
    })

    it('should render created date', () => {
      render(<ExchangeStatusTracker item={baseItem} />)

      // 날짜 형식: 2024.01.15 또는 비슷한 포맷
      expect(screen.getByText(/2024.*01.*15/)).toBeInTheDocument()
    })
  })

  describe('Status display', () => {
    it('should show pending status badge', () => {
      const pendingItem: ExchangeHistoryItem = {
        ...baseItem,
        status: 'pending',
      }

      render(<ExchangeStatusTracker item={pendingItem} />)

      expect(screen.getByText('대기중')).toBeInTheDocument()
    })

    it('should show processing status badge', () => {
      const processingItem: ExchangeHistoryItem = {
        ...baseItem,
        status: 'processing',
      }

      render(<ExchangeStatusTracker item={processingItem} />)

      expect(screen.getByText('처리중')).toBeInTheDocument()
    })

    it('should show completed status badge', () => {
      render(<ExchangeStatusTracker item={baseItem} />)

      expect(screen.getByText('완료')).toBeInTheDocument()
    })

    it('should show failed status badge', () => {
      const failedItem: ExchangeHistoryItem = {
        ...baseItem,
        status: 'failed',
        errorMessage: '발송 실패',
      }

      render(<ExchangeStatusTracker item={failedItem} />)

      expect(screen.getByText('실패')).toBeInTheDocument()
    })

    it('should display error message when status is failed', () => {
      const failedItem: ExchangeHistoryItem = {
        ...baseItem,
        status: 'failed',
        errorMessage: '잔액 부족으로 발송에 실패했습니다.',
      }

      render(<ExchangeStatusTracker item={failedItem} />)

      expect(screen.getByText(/잔액 부족으로 발송에 실패/)).toBeInTheDocument()
    })
  })

  describe('Resend functionality', () => {
    it('should show resend button when status is failed', () => {
      const failedItem: ExchangeHistoryItem = {
        ...baseItem,
        status: 'failed',
        errorMessage: '발송 실패',
      }

      render(<ExchangeStatusTracker item={failedItem} onResend={mockOnResend} />)

      expect(screen.getByRole('button', { name: /재발송/i })).toBeInTheDocument()
    })

    it('should not show resend button when status is completed', () => {
      render(<ExchangeStatusTracker item={baseItem} onResend={mockOnResend} />)

      expect(screen.queryByRole('button', { name: /재발송/i })).not.toBeInTheDocument()
    })

    it('should not show resend button when status is pending', () => {
      const pendingItem: ExchangeHistoryItem = {
        ...baseItem,
        status: 'pending',
      }

      render(<ExchangeStatusTracker item={pendingItem} onResend={mockOnResend} />)

      expect(screen.queryByRole('button', { name: /재발송/i })).not.toBeInTheDocument()
    })

    it('should not show resend button when onResend is not provided', () => {
      const failedItem: ExchangeHistoryItem = {
        ...baseItem,
        status: 'failed',
        errorMessage: '발송 실패',
      }

      render(<ExchangeStatusTracker item={failedItem} />)

      expect(screen.queryByRole('button', { name: /재발송/i })).not.toBeInTheDocument()
    })

    it('should call onResend when resend button clicked', async () => {
      const user = userEvent.setup()
      const failedItem: ExchangeHistoryItem = {
        ...baseItem,
        status: 'failed',
        errorMessage: '발송 실패',
      }

      render(<ExchangeStatusTracker item={failedItem} onResend={mockOnResend} />)

      await user.click(screen.getByRole('button', { name: /재발송/i }))

      expect(mockOnResend).toHaveBeenCalledWith(failedItem)
    })

    it('should show loading state when isResending is true', () => {
      const failedItem: ExchangeHistoryItem = {
        ...baseItem,
        status: 'failed',
        errorMessage: '발송 실패',
      }

      render(
        <ExchangeStatusTracker
          item={failedItem}
          onResend={mockOnResend}
          isResending={true}
        />
      )

      expect(screen.getByRole('button', { name: /재발송 중/i })).toBeDisabled()
    })
  })

  describe('Transaction number', () => {
    it('should display transaction number when completed', () => {
      render(<ExchangeStatusTracker item={baseItem} />)

      expect(screen.getByText(/TR123456/)).toBeInTheDocument()
    })

    it('should not display transaction number when pending', () => {
      const pendingItem: ExchangeHistoryItem = {
        ...baseItem,
        status: 'pending',
        giftishowTrNo: undefined,
      }

      render(<ExchangeStatusTracker item={pendingItem} />)

      expect(screen.queryByText(/TR123456/)).not.toBeInTheDocument()
    })
  })

  describe('Completed time', () => {
    it('should display completed time when available', () => {
      render(<ExchangeStatusTracker item={baseItem} />)

      // 완료 시간도 표시되어야 함 (시간대에 따라 다를 수 있으므로 분만 체크)
      expect(screen.getByText(/:31/)).toBeInTheDocument()
    })
  })
})
