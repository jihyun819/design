/**
 * Point Guide Page 테스트
 *
 * 포인트 안내 페이지 컴포넌트 테스트
 */

import { render, screen } from '@testing-library/react'
import { SessionProvider } from 'next-auth/react'
import PointGuidePage from '../page'

// Mock next/link
jest.mock('next/link', () => {
  return function MockLink({ children, href }: { children: React.ReactNode; href: string }) {
    return <a href={href}>{children}</a>
  }
})

// Mock next-auth
jest.mock('next-auth/react', () => ({
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
  useSession: () => ({ data: null, status: 'unauthenticated' }),
}))

// Mock Supabase client
jest.mock('@/lib/supabase/client', () => ({
  createClientSupabaseClient: () => ({
    auth: {
      getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
      onAuthStateChange: jest.fn().mockReturnValue({
        data: { subscription: { unsubscribe: jest.fn() } },
      }),
    },
  }),
}))

// Mock PageHeader (contains MobileNav which uses useRouter)
jest.mock('@/components/layout/PageHeader', () => ({
  PageHeader: () => <div data-testid="mock-page-header">PageHeader</div>,
}))

describe('PointGuidePage', () => {
  beforeEach(() => {
    render(<PointGuidePage />)
  })

  describe('Page Structure', () => {
    it('should render page title', () => {
      expect(screen.getByRole('heading', { name: /포인트 안내/i })).toBeInTheDocument()
    })

    it('should render page description', () => {
      expect(screen.getByText(/포인트를 적립하고 기프티콘으로 교환하는 방법/i)).toBeInTheDocument()
    })
  })

  describe('Point Earning Section', () => {
    it('should render earning section title', () => {
      expect(screen.getByRole('heading', { name: /포인트 적립 방법/i })).toBeInTheDocument()
    })

    it('should display A grade with 5000 points', () => {
      expect(screen.getByText(/A등급/i)).toBeInTheDocument()
      expect(screen.getByText(/5,000P/)).toBeInTheDocument()
    })

    it('should display B grade with 3000 points', () => {
      expect(screen.getByText(/B등급/i)).toBeInTheDocument()
      expect(screen.getByText(/3,000P/)).toBeInTheDocument()
    })

    it('should display C grade with 1000 points', () => {
      expect(screen.getByText(/C등급/i)).toBeInTheDocument()
      expect(screen.getByText(/1,000P/)).toBeInTheDocument()
    })

    it('should explain grade criteria', () => {
      expect(screen.getByText(/80점 이상/)).toBeInTheDocument()
      expect(screen.getByText(/50.*79점/)).toBeInTheDocument()
      expect(screen.getByText(/0.*49점/)).toBeInTheDocument()
    })

    it('should mention keyword matching', () => {
      expect(screen.getByText(/키워드 매칭/i)).toBeInTheDocument()
    })
  })

  describe('Point Usage Section', () => {
    it('should render usage section title', () => {
      expect(screen.getByRole('heading', { name: /포인트 사용 방법/i })).toBeInTheDocument()
    })

    it('should explain gifticon exchange', () => {
      // 여러 요소가 있으므로 getAllByText 사용
      const gifticonTexts = screen.getAllByText(/기프티콘/i)
      expect(gifticonTexts.length).toBeGreaterThan(0)
    })

    it('should have link to giftshop', () => {
      const link = screen.getByRole('link', { name: /기프티콘 교환하러 가기/i })
      expect(link).toHaveAttribute('href', '/giftshop')
    })
  })

  describe('Point Policy Section', () => {
    it('should render policy section title', () => {
      expect(screen.getByRole('heading', { name: /포인트 정책/i })).toBeInTheDocument()
    })

    it('should mention no expiration', () => {
      expect(screen.getByText('만료 없음')).toBeInTheDocument()
    })

    it('should display daily point limit', () => {
      expect(screen.getByText('20,000P')).toBeInTheDocument()
    })

    it('should mention refund policy', () => {
      // 여러 요소가 있으므로 getAllByText 사용
      const cancelTexts = screen.getAllByText(/취소|환불/i)
      expect(cancelTexts.length).toBeGreaterThan(0)
    })
  })

  describe('Visual Design', () => {
    it('should use dark theme background', () => {
      const container = screen.getByTestId('point-guide-container')
      expect(container).toHaveClass('bg-[#0D0D1A]')
    })

    it('should have proper text colors', () => {
      const title = screen.getByRole('heading', { name: /포인트 안내/i })
      expect(title).toHaveClass('text-[#F5EFE6]')
    })
  })
})
