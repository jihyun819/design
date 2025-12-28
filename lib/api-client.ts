/**
 * Admin API 클라이언트
 *
 * SOLID 원칙 적용:
 * - S (Single Responsibility): API 호출만 담당
 * - O (Open/Closed): 새로운 HTTP 메서드 추가 시 기존 코드 수정 불필요
 * - D (Dependency Inversion): fetch API 추상화
 *
 * @module api-client
 */

/**
 * API 호출 옵션 타입
 * credentials를 제외한 RequestInit 옵션
 */
interface ApiOptions extends Omit<RequestInit, 'credentials'> {
  credentials?: RequestCredentials
}

/**
 * Admin API 호출 기본 함수
 *
 * credentials: 'include'를 자동으로 포함하여 쿠키 전송 보장
 *
 * @param url - API 엔드포인트 URL
 * @param options - fetch 옵션 (credentials는 자동 설정)
 * @returns Promise<Response>
 *
 * @example
 * ```typescript
 * const response = await adminApiCall('/api/admin/test', {
 *   method: 'GET',
 * })
 * ```
 */
export async function adminApiCall(
  url: string,
  options?: ApiOptions
): Promise<Response> {
  return fetch(url, {
    ...options,
    credentials: 'include', // 항상 쿠키 포함
  })
}

/**
 * Admin API 편의 함수 모음
 *
 * RESTful API 메서드별로 사전 구성된 함수 제공
 */
export const adminApi = {
  /**
   * GET 요청
   *
   * @param url - API 엔드포인트 URL
   * @returns Promise<Response>
   *
   * @example
   * ```typescript
   * const response = await adminApi.get('/api/admin/settings')
   * const data = await response.json()
   * ```
   */
  get: (url: string): Promise<Response> => {
    return adminApiCall(url, { method: 'GET' })
  },

  /**
   * POST 요청
   *
   * @param url - API 엔드포인트 URL
   * @param body - 요청 body (자동으로 JSON.stringify 처리)
   * @returns Promise<Response>
   *
   * @example
   * ```typescript
   * const response = await adminApi.post('/api/admin/login', {
   *   username: 'admin',
   *   password: '1234',
   * })
   * ```
   */
  post: (url: string, body?: unknown): Promise<Response> => {
    return adminApiCall(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
  },

  /**
   * PUT 요청
   *
   * @param url - API 엔드포인트 URL
   * @param body - 요청 body (자동으로 JSON.stringify 처리)
   * @returns Promise<Response>
   *
   * @example
   * ```typescript
   * const response = await adminApi.put('/api/admin/settings', {
   *   regular_price: 10000,
   * })
   * ```
   */
  put: (url: string, body?: unknown): Promise<Response> => {
    return adminApiCall(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
  },

  /**
   * DELETE 요청
   *
   * @param url - API 엔드포인트 URL
   * @returns Promise<Response>
   *
   * @example
   * ```typescript
   * const response = await adminApi.delete('/api/admin/reviews/123')
   * ```
   */
  delete: (url: string): Promise<Response> => {
    return adminApiCall(url, { method: 'DELETE' })
  },
}
