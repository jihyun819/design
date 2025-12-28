/**
 * ProductSearchFilter 컴포넌트 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProductSearchFilter } from '../ProductSearchFilter'
import type { GiftshopFilterState } from '@/types/giftshop'

describe('ProductSearchFilter', () => {
  const defaultFilters: GiftshopFilterState = {
    searchQuery: '',
    category: 'all',
    priceRange: 'all',
    sortBy: 'popular',
  }

  const mockOnFiltersChange = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render search input', () => {
      render(
        <ProductSearchFilter
          filters={defaultFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      expect(screen.getByPlaceholderText(/상품명 검색/i)).toBeInTheDocument()
    })

    it('should render category filter', () => {
      render(
        <ProductSearchFilter
          filters={defaultFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      // Select 컴포넌트는 role="combobox"로 렌더링됨
      expect(screen.getByRole('combobox', { name: /카테고리/i })).toBeInTheDocument()
    })

    it('should render price range filter', () => {
      render(
        <ProductSearchFilter
          filters={defaultFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      expect(screen.getByRole('combobox', { name: /가격대/i })).toBeInTheDocument()
    })

    it('should render sort options', () => {
      render(
        <ProductSearchFilter
          filters={defaultFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      expect(screen.getByRole('combobox', { name: /정렬/i })).toBeInTheDocument()
    })

    it('should display product count when provided', () => {
      render(
        <ProductSearchFilter
          filters={defaultFilters}
          onFiltersChange={mockOnFiltersChange}
          productCount={42}
        />
      )

      expect(screen.getByText(/42개 상품/i)).toBeInTheDocument()
    })
  })

  describe('Search functionality', () => {
    it('should update searchQuery on input change', async () => {
      const user = userEvent.setup()

      render(
        <ProductSearchFilter
          filters={defaultFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      const searchInput = screen.getByPlaceholderText(/상품명 검색/i)
      await user.type(searchInput, '스타벅스')

      // 디바운스 대기
      await waitFor(() => {
        expect(mockOnFiltersChange).toHaveBeenCalledWith(
          expect.objectContaining({
            searchQuery: '스타벅스',
          })
        )
      }, { timeout: 500 })
    })

    it('should debounce search input', async () => {
      jest.useFakeTimers()
      const user = userEvent.setup({ delay: null })

      render(
        <ProductSearchFilter
          filters={defaultFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      const searchInput = screen.getByPlaceholderText(/상품명 검색/i)

      // 빠르게 여러 글자 입력
      await user.type(searchInput, 'abc')

      // 즉시 호출되지 않아야 함
      expect(mockOnFiltersChange).not.toHaveBeenCalled()

      // 디바운스 시간 경과
      jest.advanceTimersByTime(300)

      expect(mockOnFiltersChange).toHaveBeenCalledTimes(1)
      expect(mockOnFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          searchQuery: 'abc',
        })
      )

      jest.useRealTimers()
    })
  })

  describe('Category filter', () => {
    it('should show category options when clicked', async () => {
      const user = userEvent.setup()

      render(
        <ProductSearchFilter
          filters={defaultFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      await user.click(screen.getByRole('combobox', { name: /카테고리/i }))

      expect(screen.getByRole('option', { name: '전체' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: '커피' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: '편의점' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: '치킨' })).toBeInTheDocument()
    })

    it('should update category on selection', async () => {
      const user = userEvent.setup()

      render(
        <ProductSearchFilter
          filters={defaultFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      await user.click(screen.getByRole('combobox', { name: /카테고리/i }))
      await user.click(screen.getByRole('option', { name: '커피' }))

      expect(mockOnFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'coffee',
        })
      )
    })
  })

  describe('Price range filter', () => {
    it('should show price range options when clicked', async () => {
      const user = userEvent.setup()

      render(
        <ProductSearchFilter
          filters={defaultFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      await user.click(screen.getByRole('combobox', { name: /가격대/i }))

      expect(screen.getByRole('option', { name: '전체' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: '1,000P 이하' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: '1,000~3,000P' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: '3,000~5,000P' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: '5,000P 이상' })).toBeInTheDocument()
    })

    it('should update priceRange on selection', async () => {
      const user = userEvent.setup()

      render(
        <ProductSearchFilter
          filters={defaultFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      await user.click(screen.getByRole('combobox', { name: /가격대/i }))
      await user.click(screen.getByRole('option', { name: '3,000~5,000P' }))

      expect(mockOnFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          priceRange: '3000to5000',
        })
      )
    })
  })

  describe('Sort options', () => {
    it('should show sort options when clicked', async () => {
      const user = userEvent.setup()

      render(
        <ProductSearchFilter
          filters={defaultFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      await user.click(screen.getByRole('combobox', { name: /정렬/i }))

      expect(screen.getByRole('option', { name: '인기순' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: '가격 낮은순' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: '가격 높은순' })).toBeInTheDocument()
    })

    it('should update sortBy on selection', async () => {
      const user = userEvent.setup()

      render(
        <ProductSearchFilter
          filters={defaultFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      await user.click(screen.getByRole('combobox', { name: /정렬/i }))
      await user.click(screen.getByRole('option', { name: '가격 낮은순' }))

      expect(mockOnFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          sortBy: 'price_asc',
        })
      )
    })
  })

  describe('Filter reset', () => {
    it('should show reset button when filters are applied', () => {
      const activeFilters: GiftshopFilterState = {
        searchQuery: '커피',
        category: 'coffee',
        priceRange: 'under1000',
        sortBy: 'price_asc',
      }

      render(
        <ProductSearchFilter
          filters={activeFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      expect(screen.getByRole('button', { name: /필터 초기화/i })).toBeInTheDocument()
    })

    it('should reset all filters on reset button click', async () => {
      const user = userEvent.setup()

      const activeFilters: GiftshopFilterState = {
        searchQuery: '커피',
        category: 'coffee',
        priceRange: 'under1000',
        sortBy: 'price_asc',
      }

      render(
        <ProductSearchFilter
          filters={activeFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      await user.click(screen.getByRole('button', { name: /필터 초기화/i }))

      expect(mockOnFiltersChange).toHaveBeenCalledWith({
        searchQuery: '',
        category: 'all',
        priceRange: 'all',
        sortBy: 'popular',
      })
    })
  })

  describe('Active filter badges', () => {
    it('should show active filter badges', () => {
      const activeFilters: GiftshopFilterState = {
        searchQuery: '',
        category: 'coffee',
        priceRange: 'under1000',
        sortBy: 'popular',
      }

      render(
        <ProductSearchFilter
          filters={activeFilters}
          onFiltersChange={mockOnFiltersChange}
        />
      )

      expect(screen.getByText('커피')).toBeInTheDocument()
      expect(screen.getByText('1,000P 이하')).toBeInTheDocument()
    })
  })
})
