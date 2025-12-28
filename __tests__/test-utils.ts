/**
 * Test Utilities
 *
 * 공통 테스트 유틸리티 및 헬퍼
 */

import { renderHook, RenderHookOptions } from '@testing-library/react'
import { ReactNode } from 'react'

// Re-export testing library utilities
export * from '@testing-library/react'
export { renderHook }

/**
 * Mock API Response Factory
 */
export function createMockApiResponse<T>(data: T, success = true) {
  return {
    success,
    data,
    error: success ? undefined : 'Mock error',
  }
}

/**
 * Wait for async state updates
 */
export async function waitForNextUpdate(ms = 0) {
  await new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Create mock toast functions
 */
export function createMockToast() {
  return {
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
    info: jest.fn(),
  }
}
