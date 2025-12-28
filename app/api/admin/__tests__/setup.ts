/**
 * 관리자 API 통합 테스트 공통 설정
 *
 * Mock 설정 및 공통 유틸리티 제공
 */

import { Result } from '@/shared/result'
import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Mock 사용자 타입
 */
export interface MockUser {
  id: string
  email: string
  name: string
  provider: string
}

/**
 * Mock 관리자 사용자
 */
export const mockAdminUser: MockUser = {
  id: 'admin-user-123',
  email: 'admin@example.com',
  name: 'Admin User',
  provider: 'google',
}

/**
 * Mock 일반 사용자
 */
export const mockRegularUser: MockUser = {
  id: 'user-456',
  email: 'user@example.com',
  name: 'Regular User',
  provider: 'kakao',
}

/**
 * Mock Supabase 클라이언트 생성
 */
export const createMockSupabase = (overrides?: Partial<SupabaseClient>): SupabaseClient => {
  return {
    from: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    neq: jest.fn().mockReturnThis(),
    gte: jest.fn().mockReturnThis(),
    lte: jest.fn().mockReturnThis(),
    gt: jest.fn().mockReturnThis(),
    lt: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    range: jest.fn().mockReturnThis(),
    single: jest.fn().mockReturnThis(),
    maybeSingle: jest.fn().mockReturnThis(),
    ...overrides,
  } as unknown as SupabaseClient
}

/**
 * 인증 성공 응답 생성
 */
export const createAuthSuccessResult = (user: MockUser = mockAdminUser) => {
  return Result.ok({
    user,
    supabase: createMockSupabase(),
  })
}

/**
 * 인증 실패 응답 생성
 */
export const createAuthErrorResult = (message = '인증 실패') => {
  return Result.err(new Error(message))
}

/**
 * UseCase 성공 응답 생성
 */
export const createUseCaseSuccessResult = <T>(data: T) => {
  return Result.ok(data)
}

/**
 * UseCase 실패 응답 생성
 */
export const createUseCaseErrorResult = (message: string) => {
  return Result.err({ message })
}

/**
 * 공통 Mock Response 클래스
 */
export class MockNextResponse {
  private _body: unknown
  status: number
  headers: Map<string, string>

  constructor(body: unknown, init?: { status?: number }) {
    this._body = body
    this.status = init?.status || 200
    this.headers = new Map()
  }

  async json() {
    return this._body
  }

  static json(data: unknown, init?: { status?: number }) {
    return new MockNextResponse(data, init)
  }
}

/**
 * 공통 Mock Request 클래스
 */
export class MockNextRequest {
  url: string
  method: string
  headers: Map<string, string>
  nextUrl: { searchParams: URLSearchParams }
  private _body: unknown

  constructor(
    input: string | URL,
    init?: { method?: string; body?: string | null }
  ) {
    this.url = typeof input === 'string' ? input : input.toString()
    this.method = init?.method || 'GET'
    this.headers = new Map()
    this.nextUrl = { searchParams: new URL(this.url).searchParams }
    this._body = init?.body ? JSON.parse(init.body) : null
  }

  async json() {
    return this._body
  }
}

/**
 * Next.js Mock 설정 함수
 */
export const setupNextMocks = () => {
  jest.mock('next/server', () => ({
    NextRequest: MockNextRequest,
    NextResponse: MockNextResponse,
  }))
}
