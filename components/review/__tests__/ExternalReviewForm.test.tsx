/**
 * ExternalReviewForm 컴포넌트 테스트
 *
 * 외부 리뷰 제출 폼과 새로운 검증 상태 UI 통합을 테스트합니다.
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ExternalReviewForm from '../ExternalReviewForm'

// Mock fetch
const mockFetch = jest.fn()
global.fetch = mockFetch

// Mock toast
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  },
}))

describe('ExternalReviewForm', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    // 기본 mock 응답 설정
    mockFetch.mockImplementation((url: string) => {
      if (url === '/api/review-keyword-rules') {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              rules: [
                {
                  id: 'rule_1',
                  target: 'both',
                  keywords: ['럭키베리'],
                  condition: 'any_required',
                  description: '서비스명 필수',
                },
              ],
            }),
        })
      }
      if (url === '/api/external-reviews') {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              external_reviews: [],
            }),
        })
      }
      return Promise.resolve({
        ok: false,
        json: () => Promise.resolve({ error: 'Unknown endpoint' }),
      })
    })
  })

  // 가이드 확인 헬퍼 함수
  const confirmGuide = async (user: ReturnType<typeof userEvent.setup>) => {
    // 가이드 확인하기 버튼 클릭
    const guideButton = screen.getByRole('button', { name: /가이드 확인하기/ })
    await user.click(guideButton)

    // 모달에서 확인 버튼 클릭 (aria-label: "확인 완료")
    await waitFor(async () => {
      const confirmButton = screen.getByRole('button', { name: /확인 완료/ })
      await user.click(confirmButton)
    })

    // 가이드 확인 완료 상태 대기
    await waitFor(() => {
      expect(screen.getByText('가이드 확인 완료')).toBeInTheDocument()
    })
  }

  describe('렌더링', () => {
    it('should render form elements', async () => {
      render(<ExternalReviewForm />)

      // 로딩 후 폼 표시 대기
      await waitFor(() => {
        expect(screen.getByText('블로그 리뷰 등록')).toBeInTheDocument()
      })

      expect(screen.getByLabelText(/블로그 리뷰 URL/)).toBeInTheDocument()
      // 가이드 미확인 상태에서는 "먼저 가이드를 확인해주세요" 버튼 표시
      expect(screen.getByRole('button', { name: /먼저 가이드를 확인해주세요/ })).toBeInTheDocument()
    })

    it('should show keyword rules guide', async () => {
      render(<ExternalReviewForm />)

      await waitFor(() => {
        expect(screen.getByText('리뷰 작성 필수 조건')).toBeInTheDocument()
      })
    })

    it('should render review guide modal trigger', async () => {
      render(<ExternalReviewForm />)

      await waitFor(() => {
        expect(screen.getByText('블로그 리뷰 등록')).toBeInTheDocument()
      })

      // 가이드 보기 버튼 확인
      expect(screen.getByRole('button', { name: /가이드 보기/ })).toBeInTheDocument()
      // 가이드 확인하기 버튼 확인
      expect(screen.getByRole('button', { name: /가이드 확인하기/ })).toBeInTheDocument()
    })
  })

  describe('URL 제출', () => {
    it('should submit URL and show verification status', async () => {
      const user = userEvent.setup()

      // 제출 성공 mock
      mockFetch.mockImplementation((url: string, options?: RequestInit) => {
        if (url === '/api/review-keyword-rules') {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ rules: [] }),
          })
        }
        if (url === '/api/external-reviews' && options?.method === 'POST') {
          return Promise.resolve({
            ok: true,
            json: () =>
              Promise.resolve({
                external_review: { id: '1', status: 'pending_verification' },
                verification_status: 'pending_verification',
              }),
          })
        }
        if (url === '/api/external-reviews') {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ success: true, external_reviews: [] }),
          })
        }
        return Promise.resolve({ ok: false, json: () => Promise.resolve({}) })
      })

      render(<ExternalReviewForm />)

      await waitFor(() => {
        expect(screen.getByText('블로그 리뷰 등록')).toBeInTheDocument()
      })

      // 가이드 확인 먼저 수행
      await confirmGuide(user)

      const input = screen.getByLabelText(/블로그 리뷰 URL/)
      await user.type(input, 'https://blog.naver.com/test/123')

      const submitButton = screen.getByRole('button', { name: /제출하기/ })
      await user.click(submitButton)

      // 제출 중 표시
      await waitFor(() => {
        expect(screen.getByText(/제출 중|제출 완료/)).toBeInTheDocument()
      })
    })

    it('should show error message on invalid URL', async () => {
      const user = userEvent.setup()

      render(<ExternalReviewForm />)

      await waitFor(() => {
        expect(screen.getByText('블로그 리뷰 등록')).toBeInTheDocument()
      })

      // 가이드 확인 먼저 수행
      await confirmGuide(user)

      const input = screen.getByLabelText(/블로그 리뷰 URL/)
      // 형식은 맞지만 지원하지 않는 플랫폼
      await user.type(input, 'https://example.com/test')

      const submitButton = screen.getByRole('button', { name: /제출하기/ })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/유효한 블로그 URL을 입력해주세요/i)).toBeInTheDocument()
      })
    })
  })

  describe('검증 상태 표시', () => {
    it('should show pending_verification status after submission', async () => {
      const user = userEvent.setup()

      mockFetch.mockImplementation((url: string, options?: RequestInit) => {
        if (url === '/api/review-keyword-rules') {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ rules: [] }),
          })
        }
        if (url === '/api/external-reviews' && options?.method === 'POST') {
          return Promise.resolve({
            ok: true,
            json: () =>
              Promise.resolve({
                external_review: { id: '1', status: 'pending_verification' },
                verification_status: 'pending_verification',
              }),
          })
        }
        if (url === '/api/external-reviews') {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ success: true, external_reviews: [] }),
          })
        }
        return Promise.resolve({ ok: false, json: () => Promise.resolve({}) })
      })

      render(<ExternalReviewForm />)

      await waitFor(() => {
        expect(screen.getByText('블로그 리뷰 등록')).toBeInTheDocument()
      })

      // 가이드 확인 먼저 수행
      await confirmGuide(user)

      const input = screen.getByLabelText(/블로그 리뷰 URL/)
      await user.type(input, 'https://blog.naver.com/test/123')

      const submitButton = screen.getByRole('button', { name: /제출하기/ })
      await user.click(submitButton)

      // 검증중 상태 메시지 확인
      await waitFor(() => {
        // ReviewStatusMessages에서 표시하는 메시지
        expect(
          screen.queryByText(/블로그 글 확인 중/) ||
            screen.queryByText(/제출 완료/)
        ).toBeTruthy()
      })
    })

    it('should show verified status message', async () => {
      const user = userEvent.setup()

      mockFetch.mockImplementation((url: string, options?: RequestInit) => {
        if (url === '/api/review-keyword-rules') {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ rules: [] }),
          })
        }
        if (url === '/api/external-reviews' && options?.method === 'POST') {
          return Promise.resolve({
            ok: true,
            json: () =>
              Promise.resolve({
                external_review: { id: '1', status: 'verified' },
                verification_status: 'verified',
              }),
          })
        }
        if (url === '/api/external-reviews') {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ success: true, external_reviews: [] }),
          })
        }
        return Promise.resolve({ ok: false, json: () => Promise.resolve({}) })
      })

      render(<ExternalReviewForm />)

      await waitFor(() => {
        expect(screen.getByText('블로그 리뷰 등록')).toBeInTheDocument()
      })

      // 가이드 확인 먼저 수행
      await confirmGuide(user)

      const input = screen.getByLabelText(/블로그 리뷰 URL/)
      await user.type(input, 'https://blog.naver.com/test/123')

      const submitButton = screen.getByRole('button', { name: /제출하기/ })
      await user.click(submitButton)

      await waitFor(() => {
        expect(
          screen.queryByText(/블로그 글이 확인되었습니다/) ||
            screen.queryByText(/제출 완료/)
        ).toBeTruthy()
      })
    })
  })

  describe('기존 리뷰 표시', () => {
    it('should show existing review card when review already submitted', async () => {
      mockFetch.mockImplementation((url: string) => {
        if (url === '/api/review-keyword-rules') {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ rules: [] }),
          })
        }
        if (url === '/api/external-reviews') {
          return Promise.resolve({
            ok: true,
            json: () =>
              Promise.resolve({
                success: true,
                external_reviews: [
                  {
                    id: '1',
                    report_id: 'report_123',
                    blog_url: 'https://blog.naver.com/test',
                    status: 'pending_verification',
                    created_at: new Date().toISOString(),
                    keyword_matched: [],
                    title: '테스트 리뷰',
                    admin_comment: '',
                    payback_amount: null,
                    payback_status: null,
                    verified_at: null,
                  },
                ],
              }),
          })
        }
        return Promise.resolve({ ok: false, json: () => Promise.resolve({}) })
      })

      render(<ExternalReviewForm reportId="report_123" />)

      await waitFor(() => {
        // ExistingReviewCard가 표시됨
        expect(screen.getByText('제출된 블로그 리뷰')).toBeInTheDocument()
      }, { timeout: 3000 })
    })
  })

  describe('onSuccess 콜백', () => {
    it('should call onSuccess after successful submission', async () => {
      const user = userEvent.setup()
      const onSuccess = jest.fn()

      mockFetch.mockImplementation((url: string, options?: RequestInit) => {
        if (url === '/api/review-keyword-rules') {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ rules: [] }),
          })
        }
        if (url === '/api/external-reviews' && options?.method === 'POST') {
          return Promise.resolve({
            ok: true,
            json: () =>
              Promise.resolve({
                external_review: { id: '1', status: 'verified' },
                verification_status: 'verified',
              }),
          })
        }
        if (url === '/api/external-reviews') {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ success: true, external_reviews: [] }),
          })
        }
        return Promise.resolve({ ok: false, json: () => Promise.resolve({}) })
      })

      render(<ExternalReviewForm onSuccess={onSuccess} />)

      await waitFor(() => {
        expect(screen.getByText('블로그 리뷰 등록')).toBeInTheDocument()
      })

      // 가이드 확인 먼저 수행
      await confirmGuide(user)

      const input = screen.getByLabelText(/블로그 리뷰 URL/)
      await user.type(input, 'https://blog.naver.com/test/123')

      const submitButton = screen.getByRole('button', { name: /제출하기/ })
      await user.click(submitButton)

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalledTimes(1)
      })
    })
  })
})
