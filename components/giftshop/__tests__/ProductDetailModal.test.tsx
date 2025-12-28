/**
 * ProductDetailModal 컴포넌트 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProductDetailModal } from '../ProductDetailModal'
import type { GiftProduct } from '@/types/giftshop'

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}))

describe('ProductDetailModal', () => {
  const mockProduct: GiftProduct = {
    goodsNo: 1,
    goodsCode: 'GOODS001',
    goodsImgB: 'https://example.com/image.jpg',
    goodsComName: '스타벅스',
    goodsName: '아메리카노 Tall',
    salePrice: 4500,
    pointCost: 5000,
    realPrice: 4500,
    categoryName: '커피',
    description: '스타벅스 아메리카노 Tall 사이즈 쿠폰입니다.',
    validDays: 93,
    usageInfo: '전국 스타벅스 매장에서 사용 가능',
  }

  const mockOnOpenChange = jest.fn()
  const mockOnExchange = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should not render when product is null', () => {
      render(
        <ProductDetailModal
          product={null}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('should not render when open is false', () => {
      render(
        <ProductDetailModal
          product={mockProduct}
          open={false}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('should render product image when open and product provided', async () => {
      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      // Dialog가 열릴 때까지 대기
      const image = await screen.findByAltText(mockProduct.goodsName)
      expect(image).toBeInTheDocument()
    })

    it('should render product name', async () => {
      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      expect(await screen.findByText('아메리카노 Tall')).toBeInTheDocument()
    })

    it('should render brand name', async () => {
      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      expect(await screen.findByText('스타벅스')).toBeInTheDocument()
    })

    it('should render point cost', async () => {
      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      expect(await screen.findByText(/5,000P/)).toBeInTheDocument()
    })

    it('should render description when available', async () => {
      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      expect(
        await screen.findByText(/스타벅스 아메리카노 Tall 사이즈 쿠폰/)
      ).toBeInTheDocument()
    })

    it('should render valid days when available', async () => {
      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      expect(await screen.findByText(/93일/)).toBeInTheDocument()
    })

    it('should render usage info when available', async () => {
      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      expect(await screen.findByText(/전국 스타벅스 매장/)).toBeInTheDocument()
    })
  })

  describe('Exchange button', () => {
    it('should show exchange button when user has enough balance', async () => {
      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      const exchangeButton = await screen.findByRole('button', { name: /교환하기/i })
      expect(exchangeButton).toBeInTheDocument()
      expect(exchangeButton).not.toBeDisabled()
    })

    it('should disable exchange button when user has insufficient balance', async () => {
      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={1000}
          onExchange={mockOnExchange}
        />
      )

      const exchangeButton = await screen.findByRole('button', { name: /포인트 부족/i })
      expect(exchangeButton).toBeDisabled()
    })

    it('should call onExchange when exchange button clicked', async () => {
      const user = userEvent.setup()

      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      const exchangeButton = await screen.findByRole('button', { name: /교환하기/i })
      await user.click(exchangeButton)

      expect(mockOnExchange).toHaveBeenCalledWith(mockProduct)
    })

    it('should show loading state when isExchanging is true', async () => {
      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
          isExchanging={true}
        />
      )

      expect(await screen.findByRole('button', { name: /교환 중/i })).toBeDisabled()
    })
  })

  describe('Dialog interaction', () => {
    it('should call onOpenChange when close button clicked', async () => {
      const user = userEvent.setup()

      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      // Close 버튼 찾기 (sr-only 텍스트로)
      const closeButton = await screen.findByRole('button', { name: /close/i })
      await user.click(closeButton)

      // Dialog가 false로 호출되었는지 확인 (base-ui에서 추가 인자 전달)
      expect(mockOnOpenChange).toHaveBeenCalled()
      expect(mockOnOpenChange.mock.calls[0][0]).toBe(false)
    })
  })

  describe('User balance display', () => {
    it('should display user current balance', async () => {
      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      // 보유 포인트와 금액이 같은 컨테이너에 있지만 별도 요소로 표시됨
      expect(await screen.findByText('보유 포인트')).toBeInTheDocument()
      expect(await screen.findByText('10,000P')).toBeInTheDocument()
    })

    it('should display remaining balance after exchange', async () => {
      render(
        <ProductDetailModal
          product={mockProduct}
          open={true}
          onOpenChange={mockOnOpenChange}
          userBalance={10000}
          onExchange={mockOnExchange}
        />
      )

      // 교환 후 잔액과 금액이 같은 컨테이너에 있지만 별도 요소로 표시됨
      expect(await screen.findByText('교환 후 잔액')).toBeInTheDocument()
      expect(await screen.findByText('5,000P')).toBeInTheDocument()
    })
  })
})
